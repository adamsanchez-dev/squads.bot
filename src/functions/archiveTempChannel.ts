import { VoiceBasedChannel } from "discord.js";

export const archiveTempChannel = async ({
  channel,
}: {
  channel: VoiceBasedChannel | null;
}) => {
  await channel?.delete();
};
