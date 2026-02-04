import dayjs from "dayjs";
import { Guild, GuildMember, Role } from "discord.js";
import { IRole } from "interfaces/IRole";
import GameProfileSchema from "models/GameProfileSchema";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from "models/ProfileSchema";
import { statsApiConfigLookup } from "./statsApiConfigLookup";

export async function sanitizeMemberRoles({
  member,
  guild,
}: {
  member: GuildMember;
  guild: Guild;
}) {
  const guildRecord = await GuildSchema.findOne({
    guildId: guild.id,
  })?.populate([
    "platformRoles",
    "regionRoles",
    "voiceActivityRoles",
    "gameRankRoles",
  ]);
  const profileRecord = await ProfileSchema.findOne({
    profileId: member.user.id,
  })?.populate(["settings.platform", "settings.region"]);

  if (!profileRecord) {
    console.log(`Profile not found for user ${member.user.id}`);
    return;
  }

  if (!guildRecord) {
    console.log(`Guild record not found for server ${guild.id}`);
    return;
  }

  const currentGameProfileId = profileRecord?.settings?.gameProfiles?.reduce(
    (prev, current) => {
      const prevTimestamp = dayjs(prev.timestamp);
      const currentTimestamp = dayjs(current.timestamp);
      return currentTimestamp.isAfter(prevTimestamp) ? current : prev;
    },
    { timestamp: dayjs(0).toISOString(), profileId: "" } // Initial value with a valid ISO string and default profileId
  )?.profileId;

  const gameProfileRecord = currentGameProfileId
    ? await GameProfileSchema.findOne({
        profileId: currentGameProfileId,
      })
    : null;

  const gameConfig = await statsApiConfigLookup();
  const currentSeasonName = gameConfig?.currentSeason;

  const currentRank = gameProfileRecord?.seasonalRecords?.[currentSeasonName]?.ranked?.rank;
  
  // Function to normalize the rank format (bronze-v -> bronze-5, etc.)
  const normalizeRank = (rank: string | undefined): string | undefined => {
    if (!rank) return undefined;
    // Convert "v" to "5" and "iv" to "4", "iii" to "3", "ii" to "2", "i" to "1"
    return rank
      .toLowerCase()
      .replace(/-v$/g, '-5')
      .replace(/-iv$/g, '-4')
      .replace(/-iii$/g, '-3')
      .replace(/-ii$/g, '-2')
      .replace(/-i$/g, '-1');
  };
  
  const normalizedCurrentRank = normalizeRank(currentRank);
  
  // Debug: Check what ranks are available
  const availableRankRoles = guildRecord?.gameRankRoles?.map(r => ({ 
    abbreviation: r.abbreviation, 
    name: r.name, 
    roleId: r.roleId 
  })) || [];
  
  // Search for the role first with the original rank, then with the normalized one
  let currentRankRole = currentRank 
    ? guildRecord?.gameRankRoles?.find(
        (role) => role.abbreviation?.toLowerCase() === currentRank?.toLowerCase()
      )
    : null;
  
  // If not found with the original format, try with the normalized one
  if (!currentRankRole && normalizedCurrentRank) {
    currentRankRole = guildRecord?.gameRankRoles?.find(
      (role) => role.abbreviation?.toLowerCase() === normalizedCurrentRank?.toLowerCase()
    );
  }

  // Improved debug logs
  console.log(`🔍 Updating roles for ${member.user.tag}:`, {
    platform: profileRecord?.settings?.platform?.abbreviation,
    region: profileRecord?.settings?.region?.abbreviation,
    currentSeasonName: currentSeasonName,
    currentRank: currentRank,
    normalizedCurrentRank: normalizedCurrentRank,
    currentRankRole: currentRankRole ? { 
      abbreviation: currentRankRole.abbreviation, 
      name: currentRankRole.name,
      roleId: currentRankRole.roleId 
    } : null,
    availableRankRoles: availableRankRoles,
    hasGameProfile: !!gameProfileRecord,
    gameProfileId: gameProfileRecord?.profileId
  });
  
  if (!currentRank) {
    console.warn(`⚠️ Rank not found for ${member.user.tag}. currentRank is: ${currentRank}`);
  }
  
  if (currentRank && !currentRankRole) {
    console.warn(`⚠️ Rank role not configured for "${currentRank}" (normalized: "${normalizedCurrentRank}"). Available roles:`, availableRankRoles.map(r => r.abbreviation).join(", "));
  } else if (currentRankRole) {
    console.log(`✅ Rank role found for ${member.user.tag}: ${currentRankRole.name} (${currentRankRole.abbreviation})`);
  }

  const roleTypes = [
    {
      roles: guildRecord?.platformRoles,
      profileRole: profileRecord?.settings?.platform?.roleId,
      type: "platform"
    },
    {
      roles: guildRecord?.regionRoles,
      profileRole: profileRecord?.settings?.region?.roleId,
      type: "region"
    },
    {
      roles: guildRecord?.gameRankRoles,
      profileRole: currentRankRole?.roleId,
      type: "rank"
    },
  ];

  for (let roleType of roleTypes) {
    let extraRoles: Role[] = [];

    for (let role of member.roles.cache.values()) {
      if (
        roleType.roles?.some((element) => element.roleId === role.id) &&
        role.id !== roleType.profileRole
      ) {
        extraRoles.push(role);
      }
    }

    if (extraRoles.length > 0) {
      console.log(`Removing ${extraRoles.length} extra roles of type ${roleType.type} for ${member.user.tag}`);
      for (let role of extraRoles) {
        await member.roles.remove(role).catch((error) => {
          console.error(`Error removing role ${role.name}:`, error);
        });
      }
    }

    if (roleType.profileRole) {
      if (!member.roles.cache.has(roleType.profileRole)) {
        let role = guild.roles.cache.get(roleType.profileRole);
        if (role) {
          console.log(`✅ Adding ${roleType.type} role (${role.name}) to ${member.user.tag}`);
          await member.roles.add(role).catch((error) => {
            console.error(`❌ Error adding role ${role.name} (${roleType.type}):`, error);
          });
        } else {
          console.warn(`⚠️ Role with ID ${roleType.profileRole} not found in server for type ${roleType.type}`);
        }
      } else {
        console.log(`ℹ️ User ${member.user.tag} already has the ${roleType.type} role`);
      }
    } else {
      if (roleType.type === "rank") {
        if (currentRank) {
          console.warn(`⚠️ User ${member.user.tag} has rank "${currentRank}" (normalized: "${normalizedCurrentRank}"), but there is no role configured for this rank in the server.`);
          console.warn(`   Available rank roles: ${availableRankRoles.map(r => r.abbreviation).join(", ")}`);
          console.warn(`   Please configure a role for rank "${normalizedCurrentRank || currentRank}" in the server.`);
        } else {
          console.warn(`⚠️ Could not determine rank for user ${member.user.tag}. Cannot assign rank role.`);
        }
      } else {
        console.log(`ℹ️ No ${roleType.type} role configured for ${member.user.tag}`);
      }
    }
  }

  const profileVoiceActivityHours =
    (Number(profileRecord?.voiceChannelTime?.time) || 0) / (1000 * 60 * 60);

  let sortedRoles =
    guildRecord?.voiceActivityRoles?.sort(
      (a, b) => b.levelHours - a.levelHours
    ) ?? [];

  // Only update voice activity roles if there are configured roles
  if (sortedRoles && sortedRoles.length > 0) {
    let closestRole: IRole | undefined = sortedRoles.find(
      (role) => profileVoiceActivityHours >= role.levelHours
    );

    if (closestRole) {
      const memberRoles = member.roles.cache.map((role) => role.id);
      if (!memberRoles.includes(closestRole.roleId)) {
        await member.roles.add(closestRole.roleId).catch((error) => {
          console.error(`Error adding voice activity role:`, error);
        });
      }

      const rolesToRemove = memberRoles.filter((roleId) => {
        return (
          roleId !== closestRole.roleId &&
          sortedRoles.some((role) => role.roleId === roleId)
        );
      });

      for (const roleId of rolesToRemove) {
        await member.roles.remove(roleId).catch((error) => {
          console.error(`Error removing voice activity role:`, error);
        });
      }
    }
  }
  
  // Platform, region, and rank roles have already been updated above
  // Don't return early to ensure all roles are updated
}
