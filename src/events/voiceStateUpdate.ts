import { Events, GuildMember, VoiceState } from 'discord.js'
import { sanitizeMemberRoles } from 'functions/sanitizeProfileRoles'
import { tempChannelArchive } from "functions/tempChannelArchive";
import { tempChannelCreate } from "functions/tempChannelCreate";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { getVoiceStatus } from "functions/getVoiceStatus";
import { IProfile } from "interfaces/IProfile";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from 'models/ProfileSchema'
import VoiceChannelHistorySchema from "models/VoiceChannelHistoricSchema";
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
    state?.member! as unknown as IProfile,
    state?.guild?.id
  )

  return { guildRecord, voiceChannelRecord, profileRecord };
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
    sanitizeMemberRoles({
      member: newState.member as GuildMember,
      guild: newState.guild,
    })
    const { guildRecord, voiceChannelRecord, profileRecord } = await fetchDatabaseRecords(newState);
    if (isEntry) {
      const platform = profileRecord?.settings?.platform?.abbreviation?.toUpperCase()
      const region = profileRecord?.settings?.region?.abbreviation?.toUpperCase()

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
            embeds: [ChannelSettingsEmbed({
              creator: {
                profileId: profileRecord.profileId
              }
            })],
            components: ChannelSettingsButtons()
          }).catch(()=> console.log("The channel settings message could not be sent"))

          createdChannel.setUserLimit(5).catch(()=> console.log("The user limit could not be updated")).then(async () => {
            await VoiceChannelSchema.updateOne({
              channelId: createdChannel.id,
              archivedAt: { $exists: false }
            }, {
              creator: profileRecord?._id
            });

            new VoiceChannelHistorySchema({
              guild: guildRecord?._id,
              channel: voiceChannelRecord?._id,
              profile: profileRecord?._id,
              type: "connect",
            }).save();
          })
        }
      }
    } else {
      new VoiceChannelHistorySchema({
        guild: guildRecord?._id,
        channel: voiceChannelRecord?._id,
        profile: profileRecord?._id,
        type: "connect",
      }).save();
    }

    await ProfileSchema.findOneAndUpdate({
      profileId: newState?.member?.id,
    }, {
      $set: { "voiceChannelTime.timestamp": new Date() },
    })
  }

  if (action === "move") {
    sanitizeMemberRoles({
      member: newState.member as GuildMember,
      guild: newState.guild,
    })
    if (!isProtected && !memberCount) {
      await tempChannelArchive({ channel: oldState.channel });
    }

    if (isEntry) {
      const { profileRecord } = await fetchDatabaseRecords(newState);
      const platform = profileRecord?.settings?.platform?.abbreviation?.toUpperCase()
      const region = profileRecord?.settings?.region?.abbreviation?.toUpperCase()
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
            embeds: [ChannelSettingsEmbed({
              creator: {
                profileId: profileRecord.profileId
              }
            })],
            components: ChannelSettingsButtons()
          }).catch(()=> console.log("The channel settings message could not be sent"))

          createdChannel.setUserLimit(5).catch(()=> console.log("The user limit could not be updated"))

         await VoiceChannelSchema.updateOne({ channelId: createdChannel.id, archivedAt: { $exists: false }}, {
            creator: profileRecord?._id
         });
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

  if (action === "disconnect") {
    sanitizeMemberRoles({
      member: oldState.member as GuildMember,
      guild: oldState.guild,
    })

    if (!isProtected && !memberCount)  {
       await tempChannelArchive({ channel: oldState.channel });
    }
    const { guildRecord, profileRecord, voiceChannelRecord } = await fetchDatabaseRecords(oldState);

    new VoiceChannelHistorySchema({
      guild: guildRecord?._id,
      channel: voiceChannelRecord?._id,
      profile: profileRecord?._id,
      type: "disconnect",
    }).save();

    let timeSpent = 0;
    if (profileRecord && profileRecord.voiceChannelTime && profileRecord.voiceChannelTime.timestamp) {
      timeSpent = (Date.now() - profileRecord.voiceChannelTime.timestamp.getTime()) * (guildRecord?.voiceActivityBoost || 1)
    }
    await ProfileSchema.findOneAndUpdate({
      profileId: oldState?.member?.id,
    }, {
      $inc: { "voiceChannelTime.time": timeSpent},
      $set: { "voiceChannelTime.timestamp": null  },
    });
  }
};

export default {
  name: Events.VoiceStateUpdate,
  on: true,
  run: voiceStateUpdateHandler,
};
