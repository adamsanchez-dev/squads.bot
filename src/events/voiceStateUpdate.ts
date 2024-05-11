import { Events, GuildMember, VoiceState } from 'discord.js'
import { tempChannelArchive } from "functions/tempChannelArchive";
import { tempChannelCreate } from "functions/tempChannelCreate";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { getVoiceStatus } from "functions/getVoiceStatus";
import { IProfile } from "interfaces/IProfile";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from 'models/ProfileSchema'
import RoleSchema from 'models/RoleSchema'
import VoiceChannelHistorySchema from "models/VoiceChannelHistorySchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { ChannelSettingsButtons } from 'ui/buttons/ChannelSettingsButtons'
import { ChannelSettingsEmbed } from 'ui/embeds/ChannelSettingsEmbed'

const fetchDatabaseRecords = async (state: VoiceState) => {
  const guildRecord = await GuildSchema.findOne({
    guildId: state?.guild.id as string,
  });
  const voiceChannelRecord = await VoiceChannelSchema.findOne({
    channelId: state?.channelId as string,
  });

  const profileRecord = await findOrCreateProfile(
    state?.member! as any as IProfile,
  );

  const roleRecord = await RoleSchema.find({
    '$or': [
      { _id: profileRecord.settings.platform },
      { _id: profileRecord.settings.region }
    ]
  });

  return { guildRecord, voiceChannelRecord, profileRecord, roleRecord };
};

const voiceStateUpdateHandler = async (
  oldState: VoiceState,
  newState: VoiceState,
) => {
  const { action, memberCount, isEntry, isProtected } = await getVoiceStatus({
    oldState,
    newState,
  });

  if (action === "connect") {
    if (isEntry) {
      const { roleRecord } = await fetchDatabaseRecords(newState);
      const platform = roleRecord?.find(role => role.type === "platform")?.abbreviation?.toUpperCase()
      const region = roleRecord?.find(role => role.type === "region")?.abbreviation?.toUpperCase()

      const createdChannel = await tempChannelCreate({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
        platform: platform,
        region: region
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await tempChannelArchive({channel: channel})
          await VoiceChannelSchema.updateOne({ channelId: channel.id }, { archivedAt: new Date() });
        }
      });

      if (createdChannel) {
        if (createdChannel.members?.size < 1) {
          await tempChannelArchive({channel: createdChannel})
          await VoiceChannelSchema.updateOne({ channelId: createdChannel.id }, { archivedAt: new Date() });
        } else {
          createdChannel.send({
            embeds: [ChannelSettingsEmbed()],
            components: ChannelSettingsButtons()
          }).catch(()=> console.log("The channel settings message could not be sent"))

          createdChannel.setUserLimit(5).catch(()=> console.log("The user limit could not be updated"))
        }
      }
    }
    const { guildRecord, voiceChannelRecord, profileRecord } = await fetchDatabaseRecords(newState);
    new VoiceChannelHistorySchema({
      guild: guildRecord?._id,
      channel: voiceChannelRecord?._id,
      profile: profileRecord?._id,
      type: "connect",
    }).save();

    await ProfileSchema.findOneAndUpdate({
      profileId: newState?.member?.id,
    }, {
      $set: { "voiceChannelTime.timestamp": new Date() },
    })
  }

  if (action === "move") {
    if (!isProtected && !memberCount) {
      await tempChannelArchive({ channel: oldState.channel });
    }

    if (isEntry) {
      const { roleRecord } = await fetchDatabaseRecords(newState);
      const platform = roleRecord?.find(role => role.type === "platform")?.abbreviation?.toUpperCase()
      const region = roleRecord?.find(role => role.type === "region")?.abbreviation?.toUpperCase()
      const createdChannel = await tempChannelCreate({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
        platform: platform,
        region: region
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await tempChannelArchive({channel: channel})
          await VoiceChannelSchema.updateOne({ channelId: channel.id }, { archivedAt: new Date() });
        }
      });

      if (createdChannel) {
        if (createdChannel?.members?.size < 1) {
          await tempChannelArchive({channel: createdChannel})
          await VoiceChannelSchema.updateOne({ channelId: createdChannel.id }, { archivedAt: new Date() });
        } else {
          createdChannel?.send({
            embeds: [ChannelSettingsEmbed()],
            components: ChannelSettingsButtons()
          }).catch((reason)=> console.log("The channel settings message could not be sent", reason))

          createdChannel?.setUserLimit(5).catch((reason)=> console.log("The user limit could not be updated", reason))
        }
      }
    }

    const { guildRecord, profileRecord } = await fetchDatabaseRecords(newState);
    const oldVoiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: oldState.channelId as string,
    });
    const newVoiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: newState.channelId as string,
    });

    new VoiceChannelHistorySchema({
      guild: guildRecord?._id,
      profile: profileRecord?._id,
      type: "move",
      from: oldVoiceChannelRecord?._id,
      to: newVoiceChannelRecord?._id,
    }).save();
  }

  if (action === "disconnect" && !memberCount) {
    !isProtected && (await tempChannelArchive({ channel: oldState.channel }));
    const { guildRecord, profileRecord } = await fetchDatabaseRecords(oldState);
    const voiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: oldState.channelId as string,
    });

    new VoiceChannelHistorySchema({
      guild: guildRecord?._id,
      channel: voiceChannelRecord?._id,
      profile: profileRecord?._id,
      type: "disconnect",
    }).save();


    let timeSpent = 0;
    if (profileRecord && profileRecord.voiceChannelTime && profileRecord.voiceChannelTime.timestamp) {
      timeSpent = Date.now() - profileRecord.voiceChannelTime.timestamp.getTime();
    }
    await ProfileSchema.findOneAndUpdate({
      profileId: oldState?.member?.id,
    }, {
      $inc: { "voiceChannelTime.time": timeSpent },
      $set: { "voiceChannelTime.timestamp": null },
    });
  }
};

export default {
  name: Events.VoiceStateUpdate,
  on: true,
  run: voiceStateUpdateHandler,
};
