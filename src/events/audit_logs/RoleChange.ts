import { Profile } from "@database/Profile";
import { database } from "@database/database";
import { IGeneralRoles, IGuildSettings } from "@interfaces/IGuildSettings";
import { AuditLogChange, Guild, GuildAuditLogsEntry, User } from "discord.js";
export default {
  name: 'guildAuditLogEntryCreate',
  run: async (auditLog: GuildAuditLogsEntry, guild: Guild) => {
    if (!auditLog) return
    if (auditLog.targetType !== 'User' && auditLog.actionType !== 'Update') return
    const changes: AuditLogChange[] = auditLog.changes
    const roleChanges = changes[0] as AuditLogChange
    if (!roleChanges || !roleChanges.key) return
    if (roleChanges.key !== '$add') return
    const { new: newRoles } = roleChanges as { old: { id: string, name: string }[], new: { id: string, name: string }[] }
    const db = database("SQUADS");
    const collection = db.collection('guildSettings');
    const guildSettings = await collection.findOne({ "guild.id": guild.id }) as unknown as IGuildSettings;
    const Roles: IGeneralRoles = guildSettings?.guild?.generalRoles
    const user = auditLog?.target as User;
    const rolesArr = [
      ...Object.values(Roles.platform), ...Object.values(Roles.region)
    ];

    const updatePromises = newRoles.map(async (newRole) => {
      const matchingRole = rolesArr.find(role => newRole.id === role.id);

      if (matchingRole) {
        const platform = !['uplay', 'psn', 'xbl'].includes(matchingRole.name) ? undefined : matchingRole.name as 'uplay' | 'psn' | 'xbl';
        const region = !['eu', 'latam', 'na'].includes(matchingRole.name) ? undefined : matchingRole.name as 'eu' | 'latam' | 'na';

        return Profile.UpdateProfile({
          profile: {
            user: user,
            settings: {
              platform: platform,
              region: region
            },
            lastUpdateAt: new Date(),
            lastSuccessfulUpdateAt: new Date()
          }
        });
      }
    });

    await Promise.all(updatePromises);

  }
};
