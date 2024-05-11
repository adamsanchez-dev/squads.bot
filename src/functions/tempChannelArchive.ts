import { VoiceBasedChannel } from "discord.js";

export const tempChannelArchive = async ({
  channel,
}: {
  channel: VoiceBasedChannel | null;
}) => {
  await channel?.delete().catch(()=> console.log("The channel could not be deleted."))
};
