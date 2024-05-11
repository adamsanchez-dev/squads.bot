import {
  ChannelType,
  Guild,
  GuildMember,
  VoiceBasedChannel,
} from 'discord.js'

export const tempChannelCreate = async ({
  guild,
  parentId,
  member,
  platform,
  region,
}: {
  guild: Guild;
  parentId: string;
  member: GuildMember;
  platform?: string;
  region?: string;
}): Promise<VoiceBasedChannel> => {
  return await guild.channels.create({
    name: `${platform && region ? `${platform}-${region} | Sala de ${member?.displayName}` : `Sala de ${member?.displayName}`}`,
    type: ChannelType.GuildVoice,
    parent: parentId,
    userLimit: 1,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        allow: ["Speak", "Connect", "ViewChannel", "ReadMessageHistory", "SendMessages", "CreateInstantInvite", "Stream", "UseEmbeddedActivities", "UseVAD"],
        deny: ["EmbedLinks", "AttachFiles", "UseExternalEmojis", "UseExternalStickers", "UseApplicationCommands", "UseSoundboard", "UseExternalSounds"]
      }
    ]
  });
};
