import {
  AuditLogEvent,
  ChannelType,
  Events,
  TextChannel, User,
  VoiceChannel,
} from 'discord.js'
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { IProfile } from "interfaces/IProfile";
import GuildSchema from "models/GuildSchema";
import TextChannelSchema from "models/TextChannelSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";

const channelCreateHandler = async (channel: VoiceChannel | TextChannel) => {
  const guildRecord = await GuildSchema.findOne({
    guildId: channel.guild?.id,
  });

  if (!guildRecord) {
    console.log("Guild not found.");
    return;
  }

  const fetchedLogs = await channel.guild.fetchAuditLogs({
    limit: 1,
    type: AuditLogEvent.ChannelCreate,
  });

  const auditEntry = fetchedLogs.entries.first();

  const profileRecord = await findOrCreateProfile(
    auditEntry?.executor! as unknown as IProfile,
    channel?.guildId as string
  );

  if (channel.type === ChannelType.GuildVoice) {
    new VoiceChannelSchema({
      guild: guildRecord._id,
      channelId: channel?.id,
      nameHistory: [
        {
          name: channel?.name,
          profile: profileRecord?._id,
        },
      ],
    }).save();
  }

  if (channel.type === ChannelType.GuildText) {
    new TextChannelSchema({
      guild: guildRecord._id,
      channelId: channel?.id,
      nameHistory: [
        {
          name: channel?.name,
          profile: profileRecord?._id,
        },
      ],
    }).save();
  }
};

export default {
  name: Events.ChannelCreate,
  on: true,
  run: channelCreateHandler,
};
