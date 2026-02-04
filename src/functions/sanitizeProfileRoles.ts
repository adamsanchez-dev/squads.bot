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
    console.log(`No se encontró el perfil para el usuario ${member.user.id}`);
    return;
  }

  if (!guildRecord) {
    console.log(`No se encontró el registro del servidor ${guild.id}`);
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
  
  // Función para normalizar el formato del rango (bronze-v -> bronze-5, etc.)
  const normalizeRank = (rank: string | undefined): string | undefined => {
    if (!rank) return undefined;
    // Convertir "v" a "5" y "iv" a "4", "iii" a "3", "ii" a "2", "i" a "1"
    return rank
      .toLowerCase()
      .replace(/-v$/g, '-5')
      .replace(/-iv$/g, '-4')
      .replace(/-iii$/g, '-3')
      .replace(/-ii$/g, '-2')
      .replace(/-i$/g, '-1');
  };
  
  const normalizedCurrentRank = normalizeRank(currentRank);
  
  // Debug: Ver qué rangos están disponibles
  const availableRankRoles = guildRecord?.gameRankRoles?.map(r => ({ 
    abbreviation: r.abbreviation, 
    name: r.name, 
    roleId: r.roleId 
  })) || [];
  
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

  // Debug logs mejorados
  console.log(`🔍 Actualizando roles para ${member.user.tag}:`, {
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
    console.warn(`⚠️ No se encontró rango para ${member.user.tag}. currentRank es: ${currentRank}`);
  }
  
  if (currentRank && !currentRankRole) {
    console.warn(`⚠️ No se encontró rol de rango configurado para "${currentRank}" (normalizado: "${normalizedCurrentRank}"). Roles disponibles:`, availableRankRoles.map(r => r.abbreviation).join(", "));
  } else if (currentRankRole) {
    console.log(`✅ Rol de rango encontrado para ${member.user.tag}: ${currentRankRole.name} (${currentRankRole.abbreviation})`);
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
      console.log(`Removiendo ${extraRoles.length} roles extra de tipo ${roleType.type} para ${member.user.tag}`);
      for (let role of extraRoles) {
        await member.roles.remove(role).catch((error) => {
          console.error(`Error al remover rol ${role.name}:`, error);
        });
      }
    }

    if (roleType.profileRole) {
      if (!member.roles.cache.has(roleType.profileRole)) {
        let role = guild.roles.cache.get(roleType.profileRole);
        if (role) {
          console.log(`✅ Añadiendo rol de ${roleType.type} (${role.name}) a ${member.user.tag}`);
          await member.roles.add(role).catch((error) => {
            console.error(`❌ Error al añadir rol ${role.name} (${roleType.type}):`, error);
          });
        } else {
          console.warn(`⚠️ Rol con ID ${roleType.profileRole} no encontrado en el servidor para tipo ${roleType.type}`);
        }
      } else {
        console.log(`ℹ️ Usuario ${member.user.tag} ya tiene el rol de ${roleType.type}`);
      }
    } else {
      if (roleType.type === "rank") {
        if (currentRank) {
          console.warn(`⚠️ El usuario ${member.user.tag} tiene el rango "${currentRank}" (normalizado: "${normalizedCurrentRank}"), pero no hay un rol configurado para este rango en el servidor.`);
          console.warn(`   Roles de rango disponibles: ${availableRankRoles.map(r => r.abbreviation).join(", ")}`);
          console.warn(`   Por favor, configura un rol para el rango "${normalizedCurrentRank || currentRank}" en el servidor.`);
        } else {
          console.warn(`⚠️ No se pudo determinar el rango del usuario ${member.user.tag}. No se puede asignar rol de rango.`);
        }
      } else {
        console.log(`ℹ️ No hay rol de ${roleType.type} configurado para ${member.user.tag}`);
      }
    }
  }

  const profileVoiceActivityHours =
    (Number(profileRecord?.voiceChannelTime?.time) || 0) / (1000 * 60 * 60);

  let sortedRoles =
    guildRecord?.voiceActivityRoles?.sort(
      (a, b) => b.levelHours - a.levelHours
    ) ?? [];

  // Solo actualizar roles de actividad de voz si hay roles configurados
  if (sortedRoles && sortedRoles.length > 0) {
    let closestRole: IRole | undefined = sortedRoles.find(
      (role) => profileVoiceActivityHours >= role.levelHours
    );

    if (closestRole) {
      const memberRoles = member.roles.cache.map((role) => role.id);
      if (!memberRoles.includes(closestRole.roleId)) {
        await member.roles.add(closestRole.roleId).catch((error) => {
          console.error(`Error al añadir rol de actividad de voz:`, error);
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
          console.error(`Error al remover rol de actividad de voz:`, error);
        });
      }
    }
  }
  
  // Los roles de plataforma, región y rango ya se actualizaron arriba
  // No hacer return temprano para asegurar que todos los roles se actualicen
}
