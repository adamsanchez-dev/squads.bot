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
    }).populate(["protectedVoiceChannels"])

    const isEntry = guildRecord?.protectedVoiceChannels.some(channel => channel.channelId === newChannel.id);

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
    }).populate(['protectedVoiceChannels'])

    const isProtected = guildRecord?.protectedVoiceChannels.some(channel => channel.channelId === oldChannel.id);
    const isEntry = guildRecord?.protectedVoiceChannels.some(channel => channel.channelId === newChannel.id);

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
    }).populate(['protectedVoiceChannels'])

    const isProtected = guildRecord?.protectedVoiceChannels.some(channel => channel.channelId === oldChannel.id);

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
