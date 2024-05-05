import { VoiceState } from "discord.js";
import GuildSchema from "models/GuildSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { Schema, Types } from 'mongoose'

export const getVoiceStatus = async ({
  oldState,
  newState,
}: {
  oldState: VoiceState;
  newState: VoiceState;
}): Promise<{
  action: string;
  memberCount: number;
  isEntry?: boolean;
  isProtected?: boolean;
}> => {
  const { channel: oldChannel, channelId: oldChannelId } = oldState;
  const { channel: newChannel, channelId: newChannelId } = newState;

  if (newChannel && !oldChannel) {
    const guildRecord = await GuildSchema.findOne({
      guildId: newChannel?.guild.id as string,
    });
    const voiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: newChannel.id as string,
    });

    const isEntry =
      guildRecord?.entryChannel?.toString() ===
      voiceChannelRecord?._id?.toString();

    const memberCount = newChannel.members.size;
    return {
      action: "connect",
      memberCount,
      isEntry: isEntry,
    };
  }
  if (newChannel && oldChannel && newChannelId !== oldChannelId) {
    const guildRecord = await GuildSchema.findOne({
      guildId: oldChannel?.guild.id as string,
    });
    const oldVoiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: oldChannel.id as string,
    });
    const newVoiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: newChannel.id as string,
    });

    const isProtected = guildRecord?.protectedVoiceChannels.includes(
      oldVoiceChannelRecord?._id as Schema.Types.ObjectId
    );

    const isEntry =
      guildRecord?.entryChannel?.toString() ===
      newVoiceChannelRecord?._id?.toString();

    const memberCount = oldChannel.members.size;
    return {
      action: "move",
      memberCount,
      isEntry: isEntry,
      isProtected: isProtected,
    };
  }
  if (!newChannel && oldChannel) {
    const guildRecord = await GuildSchema.findOne({
      guildId: oldChannel?.guild.id as string,
    });
    const voiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: oldChannel.id as string,
    });

    const isProtected = guildRecord?.protectedVoiceChannels.includes(
      voiceChannelRecord?._id as Schema.Types.ObjectId,
    );

    const memberCount = oldChannel.members.size;
    return {
      action: "disconnect",
      memberCount,
      isProtected: isProtected,
    };
  }

  return {
    action: "unknown",
    memberCount: 0,
  };
};
