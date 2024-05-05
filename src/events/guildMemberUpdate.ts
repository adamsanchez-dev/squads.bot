import { Events, GuildMember, Role } from "discord.js";
import { updateProfileSettings } from 'functions/updateProfileSettings'
import { differenceWith, isEqual } from "lodash";
import GuildSchema from "models/GuildSchema";
import RoleSchema from "models/RoleSchema";
import { Schema } from 'mongoose'

type keyType = "nickname" | "roles";

function getProperty(member: GuildMember, key: keyType): any {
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
  if (changes.roles && newMember.roles.cache.size > 1) {
    const guildRecord = await GuildSchema.findOne({
      guildId: newMember.guild.id,
    });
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
    let extraPlatformRoles: Role[] = [];
    for (let role of newMember.roles.cache.values()) {
      const roleRecord = await RoleSchema.findOne({
        roleId: role.id,
      });
      if (!roleRecord) {
        continue;
      }
      if (
        platformRoles.includes(roleRecord._id) &&
        !addedRoles.includes(role.id)
      ) {
        extraPlatformRoles.push(role);
      }
    }
    for (let role of addedRoles) {
      const roleRecord = await RoleSchema.findOne({ roleId: role });
      if (roleRecord) {
        const isPlatformRole = platformRoles.includes(roleRecord._id);
        const isRegionRole = regionRoles?.includes(roleRecord._id);
        if (isPlatformRole || isRegionRole) {
          if (isPlatformRole) {
            await newMember.roles.remove(extraPlatformRoles);
            await updateProfileSettings({
              profileId: newMember.user.id,
              settings: { platform: roleRecord?._id as Schema.Types.ObjectId }
            });
          }
          if (isRegionRole) {
            let extraRegionRoles: Role[] = [];
            for (let r of newMember.roles.cache.values()) {
              const rr = await RoleSchema.findOne({ roleId: r.id });
              if (
                rr &&
                regionRoles.includes(rr._id) &&
                !addedRoles.includes(r.id)
              ) {
                extraRegionRoles.push(r);
              }
            }
            await newMember.roles.remove(extraRegionRoles);
            await updateProfileSettings({
              profileId: newMember.id,
              settings: { region: roleRecord._id as Schema.Types.ObjectId }
            });
          }
        }
      }
    }

    const removedRoles = differenceWith(
      changes.roles.before,
      changes.roles.after,
      isEqual,
    );

    for (let role of removedRoles) {
      const roleRecord = await RoleSchema.findOne({ roleId: role });
      if (roleRecord) {
        const isPlatformRole = platformRoles.includes(roleRecord._id);
        const isRegionRole = regionRoles?.includes(roleRecord._id);
        let platformRolesList: Role[] = [];
        let regionRolesList: Role[] = [];

        if(isPlatformRole || isRegionRole){
          for(let r of newMember.roles.cache.values()){
            const rr = await RoleSchema.findOne({ roleId: r.id });
            if(rr){
              if(isPlatformRole && platformRoles.includes(rr._id)){
                platformRolesList.push(r)
              }
              if(isRegionRole && regionRoles.includes(rr._id)){
                regionRolesList.push(r)
              }
            }
          }

          if(isPlatformRole && platformRolesList.length === 0){
            await newMember.roles.add(role)
          }
          if(isRegionRole && regionRolesList.length === 0){
            await newMember.roles.add(role)
          }
        }
      }
    }
  }
};
export default {
  name: Events.GuildMemberUpdate,
  on: true,
  run: memberUpdateHandler,
};
