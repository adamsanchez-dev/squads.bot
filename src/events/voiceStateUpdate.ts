import dayjs from "dayjs";
import { Events, GuildMember, VoiceState } from "discord.js";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { getVoiceStatus } from "functions/getVoiceStatus";
import { sanitizeMemberRoles } from "functions/sanitizeProfileRoles";
import { statsApiConfigLookup } from "functions/statsApiConfigLookup";
import { statsApiProfileLookupById } from "functions/statsApiProfileLookupById";
import { tempChannelArchive } from "functions/tempChannelArchive";
import { tempChannelCreate } from "functions/tempChannelCreate";
import { translateRanks } from "functions/translateRanks";
import { IGameProfile } from "interfaces/IGameProfile";
import GameProfileSchema from "models/GameProfileSchema";
import GuildSchema from "models/GuildSchema";
import ProfileSchema from "models/ProfileSchema";
import VoiceChannelHistorySchema from "models/VoiceChannelHistoricSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { ChannelSettingsButtons } from "ui/buttons/ChannelSettingsButtons";
import { ChannelSettingsEmbed } from "ui/embeds/ChannelSettingsEmbed";

const fetchDatabaseRecords = async (state: VoiceState) => {
  const guildRecord = await GuildSchema.findOne({
    guildId: state?.guild.id as string,
  });
  const voiceChannelRecord = await VoiceChannelSchema.findOne({
    channelId: state?.channelId as string,
  });

  const profileRecord = await findOrCreateProfile(
    state?.member! as GuildMember,
    state?.guild?.id
  );

  const currentGameProfileId = profileRecord?.settings?.gameProfiles?.reduce(
    (prev, current) => {
      const prevTimestamp = dayjs(prev.timestamp);
      const currentTimestamp = dayjs(current.timestamp);
      return currentTimestamp.isAfter(prevTimestamp) ? current : prev;
    },
    { timestamp: dayjs(0).toISOString(), profileId: "" } // Initial value with a valid ISO string and default profileId
  )?.profileId;

  // Fetch the game profile record from the database
  const gameProfileRecord = await GameProfileSchema.findOne({
    profileId: currentGameProfileId,
  });

  if (gameProfileRecord) {
    // Check if the `updatedAt` field is older than 6 minutes
    const isOlderThanSixMinutes =
      dayjs().diff(dayjs(gameProfileRecord.updatedAt), "minute") > 6;

    if (isOlderThanSixMinutes) {
      // Fetch the latest game profile data
      const gameProfile: IGameProfile = await statsApiProfileLookupById({
        profileId: currentGameProfileId as string,
      });

      // Update the game profile record with the new data
      gameProfileRecord.set(gameProfile);

      // Save the updated record
      await gameProfileRecord.save();
    }
  }

  return { guildRecord, voiceChannelRecord, profileRecord, gameProfileRecord };
};

const voiceStateUpdateHandler = async (
  oldState: VoiceState,
  newState: VoiceState
) => {
  const { action, memberCount, isEntry, isProtected } = await getVoiceStatus({
    oldState,
    newState,
  });
  const gameConfig = await statsApiConfigLookup();
  const currentSeasonName = gameConfig?.currentSeason;

  if (action === "connect") {
    const {
      guildRecord,
      voiceChannelRecord,
      profileRecord,
      gameProfileRecord,
    } = await fetchDatabaseRecords(newState);
    
    // Actualizar roles después de obtener los registros actualizados
    await sanitizeMemberRoles({
      member: newState.member as GuildMember,
      guild: newState.guild,
    });


    if (isEntry) {
      const platform =
        profileRecord?.settings?.platform?.abbreviation?.toUpperCase();
      const region =
        profileRecord?.settings?.region?.abbreviation?.toUpperCase();
        

      const rank = translateRanks({
        rank:
          gameProfileRecord?.seasonalRecords?.[currentSeasonName]?.ranked?.rank ||
          "unranked",
        lang: "es",
        withNumber: false,
      })?.toUpperCase();

      const createdChannel = await tempChannelCreate({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
        platform: platform,
        region: region,
        rank: rank,
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await tempChannelArchive({ channel: channel });
          await VoiceChannelSchema.updateOne(
            { channelId: channel.id },
            { archivedAt: new Date() }
          );
        }
      });

      if (createdChannel) {
        if (createdChannel.members?.size < 1) {
          await tempChannelArchive({ channel: createdChannel });
          await VoiceChannelSchema.updateOne(
            { channelId: createdChannel.id },
            { archivedAt: new Date() }
          );
        } else {
          createdChannel
            .send({
              embeds: [
                ChannelSettingsEmbed({
                  creator: {
                    profileId: profileRecord.profileId,
                  },
                }),
              ],
              components: ChannelSettingsButtons(),
            })
            .catch(() =>
              console.log("The channel settings message could not be sent")
            );

          createdChannel
            .setUserLimit(5)
            .catch(() => console.log("The user limit could not be updated"))
            .then(async () => {
              await VoiceChannelSchema.updateOne(
                {
                  channelId: createdChannel.id,
                  archivedAt: { $exists: false },
                },
                {
                  creator: profileRecord.id,
                }
              );

              new VoiceChannelHistorySchema({
                guild: guildRecord?.id,
                channel: voiceChannelRecord?.id,
                profile: profileRecord.id,
                type: "connect",
              }).save();
            });
        }
      }
    } else {
      new VoiceChannelHistorySchema({
        guild: guildRecord?.id,
        channel: voiceChannelRecord?.id,
        profile: profileRecord.id,
        type: "connect",
      }).save();
    }

    await ProfileSchema.findOneAndUpdate(
      {
        profileId: newState?.member?.id,
      },
      {
        $set: { "voiceChannelTime.timestamp": new Date() },
      }
    );

    if (
      gameProfileRecord?.displayName &&
      newState?.member?.displayName !== gameProfileRecord?.displayName
    ) {
      newState?.member
        ?.setNickname(gameProfileRecord?.displayName)
        .catch(() => {
          console.log("The nickname could not be updated");
        });
    }
  }

  if (action === "move") {
    if (!isProtected && !memberCount) {
      await tempChannelArchive({ channel: oldState.channel });
    }
    
    // Actualizar roles después de obtener los registros actualizados
    const { profileRecord: newProfileRecord } = await fetchDatabaseRecords(newState);
    await sanitizeMemberRoles({
      member: newState.member as GuildMember,
      guild: newState.guild,
    });

    if (isEntry) {
      const { profileRecord, gameProfileRecord } =
        await fetchDatabaseRecords(newState);
      const platform =
        profileRecord?.settings?.platform?.abbreviation?.toUpperCase();
      const region =
        profileRecord?.settings?.region?.abbreviation?.toUpperCase();

      const rank = translateRanks({
        rank:
          gameProfileRecord?.seasonalRecords?.[currentSeasonName]?.ranked?.rank ||
          "unranked",
        lang: "es",
        withNumber: false,
      })?.toUpperCase();

      const createdChannel = await tempChannelCreate({
        guild: newState.guild,
        parentId: newState.channel?.parentId as string,
        member: newState.member as GuildMember,
        platform: platform,
        region: region,
        rank: rank,
      }).then(async (channel) => {
        try {
          if (newState.member?.voice.channel) {
            await newState.setChannel(channel);
          }
          return channel;
        } catch (error) {
          await tempChannelArchive({ channel: channel });
          await VoiceChannelSchema.updateOne(
            { channelId: channel.id },
            { archivedAt: new Date() }
          );
        }
      });

      if (createdChannel) {
        if (createdChannel.members?.size < 1) {
          await tempChannelArchive({ channel: createdChannel });
          await VoiceChannelSchema.updateOne(
            { channelId: createdChannel.id },
            { archivedAt: new Date() }
          );
        } else {
          createdChannel
            .send({
              embeds: [
                ChannelSettingsEmbed({
                  creator: {
                    profileId: profileRecord.profileId,
                  },
                }),
              ],
              components: ChannelSettingsButtons(),
            })
            .catch(() =>
              console.log("The channel settings message could not be sent")
            );

          createdChannel
            .setUserLimit(5)
            .catch(() => console.log("The user limit could not be updated"));

          await VoiceChannelSchema.updateOne(
            { channelId: createdChannel.id, archivedAt: { $exists: false } },
            {
              creator: profileRecord.id,
            }
          );
        }
      }

      if (
        gameProfileRecord?.displayName &&
        newState?.member?.displayName !== gameProfileRecord?.displayName
      ) {
        newState?.member
          ?.setNickname(gameProfileRecord?.displayName)
          .catch(() => {
            console.log("The nickname could not be updated");
          });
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
      guild: guildRecord?.id,
      profile: profileRecord.id,
      type: "move",
      from: oldVoiceChannelRecord?.id,
      to: newVoiceChannelRecord?.id,
    }).save();
  }

  if (action === "disconnect") {
    if (!isProtected && !memberCount) {
      await tempChannelArchive({ channel: oldState.channel });
    }
    const { guildRecord, profileRecord, voiceChannelRecord } =
      await fetchDatabaseRecords(oldState);
    
    // Actualizar roles después de obtener los registros actualizados
    await sanitizeMemberRoles({
      member: oldState.member as GuildMember,
      guild: oldState.guild,
    });

    new VoiceChannelHistorySchema({
      guild: guildRecord?.id,
      channel: voiceChannelRecord?.id,
      profile: profileRecord.id,
      type: "disconnect",
    }).save();

    let timeSpent = 0;
    if (
      profileRecord &&
      profileRecord.voiceChannelTime &&
      profileRecord.voiceChannelTime.timestamp
    ) {
      timeSpent =
        (Date.now() - profileRecord.voiceChannelTime.timestamp.getTime()) *
        (guildRecord?.voiceActivityBoost || 1);
    }
    await ProfileSchema.findOneAndUpdate(
      {
        profileId: oldState?.member?.id,
      },
      {
        $inc: { "voiceChannelTime.time": timeSpent },
        $set: { "voiceChannelTime.timestamp": null },
      }
    );
  }
};

export default {
  name: Events.VoiceStateUpdate,
  on: true,
  run: voiceStateUpdateHandler,
};
