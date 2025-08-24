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

  const currentGameProfileId = profileRecord?.settings?.gameProfiles?.reduce(
    (prev, current) => {
      const prevTimestamp = dayjs(prev.timestamp);
      const currentTimestamp = dayjs(current.timestamp);
      return currentTimestamp.isAfter(prevTimestamp) ? current : prev;
    },
    { timestamp: dayjs(0).toISOString(), profileId: "" } // Initial value with a valid ISO string and default profileId
  )?.profileId;

  const gameProfileRecord = await GameProfileSchema.findOne({
    profileId: currentGameProfileId,
  });

  const gameConfig = await statsApiConfigLookup();
  const currentSeasonName = gameConfig?.currentSeason;

  const currentRankRole = guildRecord?.gameRankRoles?.find(
    (role) =>
      role.abbreviation ===
      gameProfileRecord?.seasonalRecords?.[currentSeasonName]?.ranked?.rank
  );

  const roleTypes = [
    {
      roles: guildRecord?.platformRoles,
      profileRole: profileRecord?.settings?.platform?.roleId,
    },
    {
      roles: guildRecord?.regionRoles,
      profileRole: profileRecord?.settings?.region?.roleId,
    },
    {
      roles: guildRecord?.gameRankRoles,
      profileRole: currentRankRole?.roleId,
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
      for (let role of extraRoles) {
        await member.roles.remove(role);
      }
    }

    if (roleType.profileRole && !member.roles.cache.has(roleType.profileRole)) {
      let role = guild.roles.cache.get(roleType.profileRole);
      if (role) {
        await member.roles.add(role);
      }
    }
  }

  const profileVoiceActivityHours =
    (Number(profileRecord?.voiceChannelTime?.time) || 0) / (1000 * 60 * 60);

  let sortedRoles =
    guildRecord?.voiceActivityRoles?.sort(
      (a, b) => b.levelHours - a.levelHours
    ) ?? [];

  let closestRole: IRole | undefined = sortedRoles.find(
    (role) => profileVoiceActivityHours >= role.levelHours
  );

  if (!closestRole) {
    console.log("No closest role found");
    return;
  }

  const memberRoles = member.roles.cache.map((role) => role.id);
  if (!memberRoles.includes(closestRole.roleId)) {
    member.roles.add(closestRole.roleId).catch(console.error);
  }

  const rolesToRemove = memberRoles.filter((roleId) => {
    return (
      roleId !== closestRole.roleId &&
      sortedRoles.some((role) => role.roleId === roleId)
    );
  });

  rolesToRemove.forEach((roleId) =>
    member.roles.remove(roleId).catch(console.error)
  );
}
