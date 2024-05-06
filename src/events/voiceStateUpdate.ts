import { Component, ButtonStyle, Events, GuildMember, VoiceState } from 'discord.js'
import { archiveTempChannel } from "functions/archiveTempChannel";
import { createTempChannel } from "functions/createTempChannel";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { getVoiceStatus } from "functions/getVoiceStatus";
import { IProfile } from "interfaces/IProfile";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from 'models/ProfileSchema'
import VoiceChannelHistorySchema from "models/VoiceChannelHistorySchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { BasicButtonRow } from 'ui/buttons/BasicButtonRow';
import { BasicEmbed } from 'ui/embeds/BasicEmbed'

const fetchDatabaseRecords = async (state: VoiceState) => {
  const guildRecord = await GuildSchema.findOne({
    guildId: state.guild.id as string,
  });
  const voiceChannelRecord = await VoiceChannelSchema.findOne({
    channelId: state.channelId as string,
  });

  const profileRecord = await findOrCreateProfile(
    state.member! as any as IProfile,
  );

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
    if (isEntry) {
      const createdChannel = await createTempChannel({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await archiveTempChannel({channel: channel})
          await VoiceChannelSchema.updateOne({ channelId: channel.id }, { archivedAt: new Date() });
        }
      });

      if (createdChannel) {
        if (createdChannel?.members?.size < 1) {
          await archiveTempChannel({channel: createdChannel})
          await VoiceChannelSchema.updateOne({ channelId: createdChannel.id }, { archivedAt: new Date() });
        } else {
          createdChannel?.send({
            embeds: [await BasicEmbed({
              color: "Blurple",
              title: "Voice Channel Update",
              description: "GG",
              fields: [
                {
                  name: "Platform",
                  value: "N/A",
                },
                {
                  name: "Region",
                  value: "N/A",
                },
              ],
            })],
            components: [
              await BasicButtonRow({
                buttons: [
                  {customId: "open-alert", label: "Solicitar soporte", style: ButtonStyle.Primary},
                  {customId: "increase-limit", label: "-", style: ButtonStyle.Primary}
                ]
              }),
            ]
          })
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
      await archiveTempChannel({ channel: oldState.channel });
    }

    if (isEntry) {
      const createdChannel = await createTempChannel({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await archiveTempChannel({channel: channel})
          await VoiceChannelSchema.updateOne({ channelId: channel.id }, { archivedAt: new Date() });
        }
      });

      if (createdChannel) {
        if (createdChannel?.members?.size < 1) {
          await archiveTempChannel({channel: createdChannel})
          await VoiceChannelSchema.updateOne({ channelId: createdChannel.id }, { archivedAt: new Date() });
        } else {
          createdChannel?.send({
            embeds: [await BasicEmbed({
              color: "Blurple",
              title: "Voice Channel Update",
              description: "GG",
              fields: [
                {
                  name: "Platform",
                  value: "N/A",
                },
                {
                  name: "Region",
                  value: "N/A",
                },
              ],
            })],
            components: [
              await BasicButtonRow({
                buttons: [
                  {customId: "open-alert", label: "Solicitar soporte", style: ButtonStyle.Primary},
                  {customId: "increase-limit", label: "-", style: ButtonStyle.Primary}
                ]
              }),
            ]
          })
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
    !isProtected && (await archiveTempChannel({ channel: oldState.channel }));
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
