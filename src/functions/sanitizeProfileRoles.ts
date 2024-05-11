import { Guild, GuildMember, Role } from 'discord.js'
import GuildSchema from 'models/GuildSchema'
import ProfileSchema from 'models/ProfileSchema'

export async function sanitizeMemberRoles ({
  member,
  guild
}: {
  member: GuildMember;
  guild: Guild;
}) {

  const guildRecord = await GuildSchema.findOne({ guildId: guild.id, })?.populate(["platformRoles", "regionRoles"])
  const profileRecord = await ProfileSchema.findOne({ profileId: member.user.id })?.populate("settings.platform settings.region");

  const roleTypes = [
    { roles: guildRecord?.platformRoles, profileRole: profileRecord?.settings?.platform?.roleId },
    { roles: guildRecord?.regionRoles, profileRole: profileRecord?.settings?.region?.roleId },
  ]

  for (let roleType of roleTypes) {
    let extraRoles : Role[] = [];

    for (let role of member.roles.cache.values()) {
      if (roleType.roles?.some(element => element.roleId === role.id) && role.id !== roleType.profileRole ) {
        extraRoles.push(role);
      }
    }

    if(extraRoles.length > 0) {
      for(let role of extraRoles) {
        await member.roles.remove(role);
      }
    }

    console.log(roleType.profileRole, member.roles.cache.has(roleType?.profileRole as string))
    if (roleType.profileRole && !member.roles.cache.has(roleType.profileRole)) {
      let role = guild.roles.cache.get(roleType.profileRole);
      if (role) {
        await member.roles.add(role);
      }
    }

  }
}