import { ChannelType, Events, TextChannel, VoiceChannel } from "discord.js";
import GuildSchema from "models/GuildSchema";
import TextChannelSchema from "models/TextChannelSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";

const chanelDeleteHandler = async (channel: VoiceChannel | TextChannel) => {
  const guildRecord = await GuildSchema.findOne({
    guildId: channel.guild?.id,
  });

  if (!guildRecord) {
    console.log("Guild not found.");
    return;
  }

  if (channel.type === ChannelType.GuildVoice) {
    const voiceChannelRecord = await VoiceChannelSchema.findOneAndUpdate(
      {
        guild: guildRecord.id,
        channelId: channel?.id,
      },
      {
        archivedAt: new Date(),
      },
    );

    if (voiceChannelRecord) {
      await GuildSchema.findOneAndUpdate(
        { _id: guildRecord.id },
        {
          $pull: { protectedVoiceChannels: voiceChannelRecord.id },
          ...(guildRecord?.entryChannel?.toString() ===
            voiceChannelRecord.id.toString() && { entryChannel: null }),
        },
      );
    }
  }

  if (channel.type === ChannelType.GuildText) {
    const textChannelRecord = await TextChannelSchema.findOneAndUpdate(
      {
        guild: guildRecord.id,
        channelId: channel?.id,
      },
      {
        archivedAt: new Date(),
      },
    );

    if (textChannelRecord) {
      await GuildSchema.findOneAndUpdate(
        { _id: guildRecord.id },
        {
          $pull: { protectedTextChannels: textChannelRecord.id },
          ...(guildRecord?.alertsChannel?.toString() ===
            textChannelRecord.id.toString() && { alertsChannel: null }),

          ...(guildRecord?.banNotificationsChannel?.toString() ===
            textChannelRecord.id.toString() && {
            banNotificationsChannel: null,
          }),

          ...(guildRecord?.timeoutNotificationsChannel?.toString() ===
            textChannelRecord.id.toString() && {
            timeoutNotificationsChannel: null,
          }),
        },
      );
    }
  }
};

export default {
  name: Events.ChannelDelete,
  on: true,
  run: chanelDeleteHandler,
};
