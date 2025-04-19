import { Events, Role } from "discord.js";
import GuildSchema from "models/GuildSchema";
import RoleSchema from "models/RoleSchema";

export const guildRoleUpdateHandler = async (oldRole: Role, newRole: Role) => {
  if (oldRole.name === newRole.name) return;

  const guildRecord = await GuildSchema.findOne({
    guildId: newRole.guild.id,
  });

  await RoleSchema.findOneAndUpdate(
    { roleId: newRole.id },
    {
      guild: guildRecord?.id,
      name: newRole.name,
    }
  );
};

export default {
  name: Events.GuildRoleUpdate,
  on: true,
  run: guildRoleUpdateHandler,
};
