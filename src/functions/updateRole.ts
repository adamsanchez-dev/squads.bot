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

  if (levelHours >= 0) {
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
      { guild: guildRecord._id, roleId: role.id },
      { $set: updates },
      { new: true, upsert: true },
    );

    if (type === "platform") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            platformRoles: roleRecord._id,
          },
          $pull: {
            regionRoles: roleRecord._id,
            alertRoles: roleRecord._id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "region") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            regionRoles: roleRecord._id,
          },
          $pull: {
            platformRoles: roleRecord._id,
            alertRoles: roleRecord._id,
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "alert") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            alertRoles: roleRecord._id,
          },
          $pull: {
            platformRoles: roleRecord._id,
            regionRoles: roleRecord._id
          },
        },
        { new: true, upsert: true }
      );
    } else if (type === "voice-activity") {
      await GuildSchema.findOneAndUpdate(
        { guildId: role.guild.id },
        {
          $addToSet: {
            voiceActivityRoles: roleRecord._id,
          },
          $pull: {
            platformRoles: roleRecord._id,
            regionRoles: roleRecord._id,
            alertRoles: roleRecord._id
          },
        },
        { new: true, upsert: true }
      );
    }
  } catch (err) {
    throw new Error("Could not update role");
  }
};
