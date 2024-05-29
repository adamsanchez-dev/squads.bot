import { Events, GuildMember, Role } from "discord.js";
import { findOrCreateProfile } from 'functions/findOrCreateProfile'
import { updateProfileSettings } from 'functions/updateProfileSettings'
import { IProfile } from 'interfaces/IProfile'
import { differenceWith, isEqual } from "lodash";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from 'models/ProfileSchema'

type keyType = "nickname" | "roles";

function getProperty(member: GuildMember, key: keyType) {
  if (key === "nickname") {
    return member.nickname;
  } else if (key === "roles") {
    return [...member.roles.cache.keys()];
  }
  return undefined;
}

const memberUpdateHandler = async (
  oldMember: GuildMember,
  newMember: GuildMember,
) => {
  let changes: { [key in keyType]?: { before: any; after: any } } = {};
  const keysToCompare: keyType[] = ["nickname", "roles"];
  for (let key of keysToCompare) {
    const oldProperty = getProperty(oldMember, key);
    const newProperty = getProperty(newMember, key);
    if (!isEqual(oldProperty, newProperty)) {
      changes[key] = { before: oldProperty, after: newProperty };
    }
  }

  if (changes.roles) {
    const guildRecord = await GuildSchema.findOne({
      guildId: newMember.guild.id,
    }).populate(["platformRoles", "regionRoles", "voiceActivityRoles"])

    const profileRecord = await ProfileSchema.findOne({
      profileId: newMember.user.id,
    })?.populate(["settings.platform", "settings.region"]);

    if (!profileRecord) {
      throw new Error("Profile not found");
    }

    if (!guildRecord) {
      throw new Error("Guild not found");
    }
    const addedRoles = differenceWith(
      changes.roles.after,
      changes.roles.before,
      isEqual,
    );
    const platformRoles = guildRecord?.platformRoles;
    const regionRoles = guildRecord?.regionRoles;
    const voiceRoles = guildRecord?.voiceActivityRoles;
    let extraPlatformRoles: Role[] = [];
    for (let role of newMember.roles.cache.values()) {
      if (
        platformRoles.some(element => element.roleId === role.id) &&
        !addedRoles.includes(role.id)
      ) {
        extraPlatformRoles.push(role);
      }
    }
    for (let role of addedRoles) {
      const isPlatformRole = platformRoles.some(element => element.roleId === role);
      const isRegionRole = regionRoles.some(element => element.roleId === role);
      if (isPlatformRole || isRegionRole) {
        if (isPlatformRole) {
          await newMember.roles.remove(extraPlatformRoles);
          await updateProfileSettings({
            profileId: newMember.user.id,
            settings: { platform: platformRoles.find(element => element.roleId === role)?._id }
          });
        }
        if (isRegionRole) {
          let extraRegionRoles: Role[] = [];
          for (let r of newMember.roles.cache.values()) {
            const regionRole = regionRoles.find(element => element.roleId === r.id);
            if (
              regionRole &&
              regionRoles.some(element => element.roleId === r.id) &&
              !addedRoles.includes(r.id)
            ) {
              extraRegionRoles.push(r);
            }
          }
          await newMember.roles.remove(extraRegionRoles);
          await updateProfileSettings({
            profileId: newMember.id,
            settings: { region: regionRoles.find(element => element.roleId === role)?._id }
          });
        }
      }
    }

    const removedRoles = differenceWith(
      changes.roles.before,
      changes.roles.after,
      isEqual,
    );

    for(let role of removedRoles) {
      const isVoiceRole = voiceRoles.some(element => element.roleId === role);
      const isPlatformRole = platformRoles.some(element => element.roleId === role);
      const isRegionRole = regionRoles.some(element => element.roleId === role);
      let platformRolesList: Role[] = [];
      let regionRolesList: Role[] = [];
      let voiceRolesList: Role[] = [];

      if(isVoiceRole || isPlatformRole || isRegionRole){
        for(let r of newMember.roles.cache.values()){
          if(isVoiceRole && voiceRoles.some(element => element.roleId === r.id)){
            voiceRolesList.push(r)
          }

          if(isPlatformRole && platformRoles.some(element => element.roleId === r.id)){
            platformRolesList.push(r)
          }

          if(isRegionRole && regionRoles.some(element => element.roleId === r.id)){
            regionRolesList.push(r)
          }
        }

        if(isVoiceRole && voiceRolesList.length === 0){
          await newMember.roles.add(role)
        }
        if(isPlatformRole && platformRolesList.length === 0){
          if (profileRecord.settings?.platform?.roleId === role) {
            await newMember.roles.add(role)
          }
        }
        if(isRegionRole && regionRolesList.length === 0){
          if (profileRecord.settings?.region?.roleId === role) {
            await newMember.roles.add(role)
          }
        }
      }
    }
  }

  if (changes.nickname) {
    await findOrCreateProfile(newMember as unknown as IProfile, newMember.guild.id);
  }
};
export default {
  name: Events.GuildMemberUpdate,
  on: true,
  run: memberUpdateHandler,
};
