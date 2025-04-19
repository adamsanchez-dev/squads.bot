import { Role } from "discord.js";
import GuildSchema from "models/GuildSchema";
import RoleSchema from "models/RoleSchema";

export const updateRole = async ({
  role,
  abbreviation,
  levelHours = 0,
  type,
}: {
  role: Role;
  abbreviation: string;
  levelHours?: number;
  type: string;
}) => {
  const updates: Record<string, string | number> = {};

  if (type) {
    updates["type"] = type;
  }

  if (abbreviation) {
    updates["abbreviation"] = abbreviation;
  }

  if (levelHours >= 0 && type === "voice-activity") {
    updates["levelHours"] = levelHours;
  }

  if (role.name) {
    updates["name"] = role.name;
  }

  try {
    const guildRecord = await GuildSchema.findOne({ guildId: role.guild.id });

    if (!guildRecord) {
      throw new Error("Guild not found");
    }

    const roleRecord = await RoleSchema.findOneAndUpdate(
      { guild: guildRecord.id, roleId: role.id },
      { $set: updates },
      { new: true, upsert: true }
    );

    if (type === "platform") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            platformRoles: roleRecord.id,
          },
          $pull: {
            regionRoles: roleRecord.id,
            alertRoles: roleRecord.id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "region") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            regionRoles: roleRecord.id,
          },
          $pull: {
            platformRoles: roleRecord.id,
            alertRoles: roleRecord.id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "alert") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            alertRoles: roleRecord.id,
          },
          $pull: {
            platformRoles: roleRecord.id,
            regionRoles: roleRecord.id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "voice-activity") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            voiceActivityRoles: roleRecord.id,
          },
          $pull: {
            platformRoles: roleRecord.id,
            regionRoles: roleRecord.id,
            alertRoles: roleRecord.id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "rank") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            gameRankRoles: roleRecord.id,
          },
          $pull: {
            platformRoles: roleRecord.id,
            regionRoles: roleRecord.id,
            alertRoles: roleRecord.id,
            voiceActivityRoles: roleRecord.id,
          },
        },
        { new: true, upsert: true }
      );
    }
  } catch (err) {
    throw new Error("Could not update role");
  }
};
