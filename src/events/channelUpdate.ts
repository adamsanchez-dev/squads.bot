import {
  AuditLogEvent,
  ChannelType,
  Events, GuildMember,
  TextChannel, User,
  VoiceChannel,
} from 'discord.js'
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { isEqual } from "lodash";
import GuildSchema from "models/GuildSchema";
import TextChannelSchema from "models/TextChannelSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";

const channelUpdateHandler = async (
  oldChannel: VoiceChannel | TextChannel,
  newChannel: VoiceChannel | TextChannel,
) => {
  type ChannelProps = TextChannel & VoiceChannel;
  let changes: { [key: string]: { before?: ChannelProps; after?: ChannelProps } } = {};

  for (let key in oldChannel) {
    if (
      !isEqual(
        (oldChannel as ChannelProps)[key],
        (newChannel as ChannelProps)[key],
      )
    ) {
      if (!changes[key]) {
        changes[key] = { before: undefined, after: undefined };
      }

      changes[key].before = (oldChannel as ChannelProps)[key];
      changes[key].after = (newChannel as ChannelProps)[key];
    }
  }

  const guildRecord = await GuildSchema.findOne({
    guildId: newChannel.guild?.id,
  });

  if (!guildRecord) {
    console.log("Guild not found.");
    return;
  }

  if (changes.name) {
    const fetchedLogs = await newChannel.guild.fetchAuditLogs({
      limit: 1,
      type: AuditLogEvent.ChannelUpdate,
    });

    const auditEntry = fetchedLogs.entries.first();

    const profile = newChannel.guild?.members?.resolve(auditEntry?.executor?.id as string) as GuildMember

    const profileRecord = await findOrCreateProfile(
      profile,
      newChannel?.guildId as string
    );

    newChannel.type === ChannelType.GuildText &&
      (await TextChannelSchema.findOneAndUpdate(
        {
          guild: guildRecord.id,
          channelId: newChannel.id as string,
        },
        {
          $push: {
            nameHistory: {
              name: changes.name.after,
              profile: profileRecord.id,
            },
          },
        },
      ));

    (newChannel.type === ChannelType.GuildVoice && !profileRecord.bot)  &&
      (await VoiceChannelSchema.findOneAndUpdate(
        {
          guild: guildRecord.id,
          channelId: newChannel.id as string,
        },
        {
          $push: {
            nameHistory: {
              name: changes.name.after,
              profile: profileRecord.id,
            },
          },
        },
      ));
  }
};

export default {
  name: Events.ChannelUpdate,
  on: true,
  run: channelUpdateHandler,
};
