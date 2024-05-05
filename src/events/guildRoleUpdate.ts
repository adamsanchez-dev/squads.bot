import { Events, Role } from 'discord.js'
import GuildSchema from 'models/GuildSchema'
import RoleSchema from 'models/RoleSchema'

export const guildRoleUpdateHandler = async (oldRole: Role, newRole: Role) => {
  console.log(newRole.name)
  if (oldRole.name === newRole.name) return;

  const guildRecord = await GuildSchema.findOne({
    guildId: newRole.guild.id
  })

  await RoleSchema.findOneAndUpdate(
    { roleId: newRole.id },
    {
      guild: guildRecord?._id,
      name: newRole.name
    }
  );
};

export default {
  name: Events.GuildRoleUpdate,
  on: true,
  run: guildRoleUpdateHandler,
};
