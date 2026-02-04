import { Events, GuildMember, Role } from "discord.js";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { statsApiConfigLookup } from "functions/statsApiConfigLookup";
import { updateProfileSettings } from "functions/updateProfileSettings";
import { differenceWith, isEqual } from "lodash";
import GameProfileSchema from "models/GameProfileSchema";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from "models/ProfileSchema";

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
  newMember: GuildMember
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
    }).populate([
      "platformRoles",
      "regionRoles",
      "voiceActivityRoles",
      "gameRankRoles",
    ]);

    const profileRecord = await ProfileSchema.findOne({
      profileId: newMember.user.id,
    })?.populate(["settings.platform", "settings.region"]);

    if (!profileRecord) {
      throw new Error("Profile not found");
    }

    if (!guildRecord) {
      throw new Error("Guild not found");
    }

    const currentGameProfileId = profileRecord?.settings?.gameProfiles?.reduce(
      (prev, current) => {
        const prevTimestamp = new Date(prev.timestamp);
        const currentTimestamp = new Date(current.timestamp);
        return currentTimestamp > prevTimestamp ? current : prev;
      },
      { timestamp: new Date(0).toISOString(), profileId: "" } // Initial value with a valid ISO string and default profileId
    )?.profileId;

    const gameProfileRecord = await GameProfileSchema.findOne({
      profileId: currentGameProfileId,
    });

    const gameConfig = await statsApiConfigLookup();
    const currentSeasonName = gameConfig?.currentSeason;

    const currentRank = gameProfileRecord?.seasonalRecords?.[currentSeasonName]?.ranked?.rank;
    
    // Función para normalizar el formato del rango (bronze-v -> bronze-5, etc.)
    const normalizeRank = (rank: string | undefined): string | undefined => {
      if (!rank) return undefined;
      return rank
        .toLowerCase()
        .replace(/-v$/g, '-5')
        .replace(/-iv$/g, '-4')
        .replace(/-iii$/g, '-3')
        .replace(/-ii$/g, '-2')
        .replace(/-i$/g, '-1');
    };
    
    const normalizedCurrentRank = normalizeRank(currentRank);
    
    // Buscar el rol primero con el rango original, luego con el normalizado
    let currentRankRole = currentRank 
      ? guildRecord?.gameRankRoles?.find(
          (role) => role.abbreviation?.toLowerCase() === currentRank?.toLowerCase()
        )
      : null;
    
    // Si no se encuentra con el formato original, intentar con el normalizado
    if (!currentRankRole && normalizedCurrentRank) {
      currentRankRole = guildRecord?.gameRankRoles?.find(
        (role) => role.abbreviation?.toLowerCase() === normalizedCurrentRank?.toLowerCase()
      );
    }

    const addedRoles = differenceWith(
      changes.roles.after,
      changes.roles.before,
      isEqual
    );
    const platformRoles = guildRecord?.platformRoles;
    const regionRoles = guildRecord?.regionRoles;
    const voiceRoles = guildRecord?.voiceActivityRoles;
    const gameRankRoles = guildRecord?.gameRankRoles;
    let extraPlatformRoles: Role[] = [];
    for (let role of newMember.roles.cache.values()) {
      if (
        platformRoles.some((element) => element.roleId === role.id) &&
        !addedRoles.includes(role.id)
      ) {
        extraPlatformRoles.push(role);
      }
    }
    for (let role of addedRoles) {
      const isPlatformRole = platformRoles.some(
        (element) => element.roleId === role
      );
      const isRegionRole = regionRoles.some(
        (element) => element.roleId === role
      );

      const isGameRankRole = gameRankRoles.some(
        (element) => element.roleId === role
      );

      if (isGameRankRole) {
        if (currentRankRole?.roleId !== role) {
          await newMember.roles.remove(role);
        }
      }

      if (isPlatformRole || isRegionRole) {
        if (isPlatformRole) {
          await newMember.roles.remove(extraPlatformRoles);
          await updateProfileSettings({
            profileId: newMember.user.id,
            settings: {
              platform: platformRoles.find((element) => element.roleId === role)
                ?.id,
            },
          });
        }
        if (isRegionRole) {
          let extraRegionRoles: Role[] = [];
          for (let r of newMember.roles.cache.values()) {
            const regionRole = regionRoles.find(
              (element) => element.roleId === r.id
            );
            if (
              regionRole &&
              regionRoles.some((element) => element.roleId === r.id) &&
              !addedRoles.includes(r.id)
            ) {
              extraRegionRoles.push(r);
            }
          }
          await newMember.roles.remove(extraRegionRoles);
          await updateProfileSettings({
            profileId: newMember.id,
            settings: {
              region: regionRoles.find((element) => element.roleId === role)
                ?.id,
            },
          });
        }
      }
    }

    const removedRoles = differenceWith(
      changes.roles.before,
      changes.roles.after,
      isEqual
    );

    for (let role of removedRoles) {
      const isVoiceRole = voiceRoles.some((element) => element.roleId === role);
      const isPlatformRole = platformRoles.some(
        (element) => element.roleId === role
      );
      const isRegionRole = regionRoles.some(
        (element) => element.roleId === role
      );
      const isGameRankRole = gameRankRoles.some(
        (element) => element.roleId === role
      );
      let platformRolesList: Role[] = [];
      let regionRolesList: Role[] = [];
      let voiceRolesList: Role[] = [];
      let gameRankRolesList: Role[] = [];

      if (isVoiceRole || isPlatformRole || isRegionRole || isGameRankRole) {
        for (let r of newMember.roles.cache.values()) {
          if (
            isVoiceRole &&
            voiceRoles.some((element) => element.roleId === r.id)
          ) {
            voiceRolesList.push(r);
          }

          if (
            isPlatformRole &&
            platformRoles.some((element) => element.roleId === r.id)
          ) {
            platformRolesList.push(r);
          }

          if (
            isRegionRole &&
            regionRoles.some((element) => element.roleId === r.id)
          ) {
            regionRolesList.push(r);
          }

          if (
            isGameRankRole &&
            gameRankRoles.some((element) => element.roleId === r.id)
          ) {
            gameRankRolesList.push(r);
          }
        }

        if (isVoiceRole && voiceRolesList.length === 0) {
          await newMember.roles.add(role);
        }
        if (isPlatformRole && platformRolesList.length === 0) {
          if (profileRecord.settings?.platform?.roleId === role) {
            await newMember.roles.add(role);
          }
        }
        if (isRegionRole && regionRolesList.length === 0) {
          if (profileRecord.settings?.region?.roleId === role) {
            await newMember.roles.add(role);
          }
        }
        if (isGameRankRole) {
          if (currentRankRole?.roleId === role) {
            await newMember.roles.add(role);
          }
        }
      }
    }
  }

  if (changes.nickname) {
    await findOrCreateProfile(newMember as GuildMember, newMember.guild.id);
  }
};
export default {
  name: Events.GuildMemberUpdate,
  on: true,
  run: memberUpdateHandler,
};
