import { ChannelType, Events, GuildAuditLogsEntry } from "discord.js";

const guildAuditLogEntryCreateHandler = async (entry: GuildAuditLogsEntry) => {
  const { changes } = entry;
};

export default {
  name: Events.GuildAuditLogEntryCreate,
  on: true,
  run: guildAuditLogEntryCreateHandler,
};
