import { ChannelType, Guild, GuildMember, VoiceBasedChannel } from "discord.js";

export const tempChannelCreate = async ({
  guild,
  parentId,
  member,
  platform,
  region,
  rank,
}: {
  guild: Guild;
  parentId: string;
  member: GuildMember;
  platform?: string;
  region?: string;
  rank?: string;
}): Promise<VoiceBasedChannel> => {
  let name = "";

  if (platform && region) {
    name = rank
      ? `${platform}-${region} | ${rank}`
      : `${platform}-${region} | Sala de ${member?.displayName}`;
  } else {
    name = rank ? `${rank}` : `Sala de ${member?.displayName}`;
  }

  return await guild.channels.create({
    name: name,
    type: ChannelType.GuildVoice,
    parent: parentId,
    userLimit: 1,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        allow: [
          "Speak",
          "Connect",
          "ViewChannel",
          "ReadMessageHistory",
          "SendMessages",
          "CreateInstantInvite",
          "Stream",
          "UseEmbeddedActivities",
          "UseVAD",
        ],
        deny: [
          "EmbedLinks",
          "AttachFiles",
          "UseExternalEmojis",
          "UseExternalStickers",
          "UseApplicationCommands",
          "UseSoundboard",
          "UseExternalSounds",
        ],
      },
    ],
  });
};
