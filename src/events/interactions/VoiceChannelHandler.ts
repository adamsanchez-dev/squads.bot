import { database } from "@database/database";
import { createSettingsButtons } from "@ui-elements/buttons/Settings";
import { createSettingsEmbed } from "@ui-elements/embeds/Settings";
import { RankTranslate } from "@utils/RankTranslate";
import { ChannelType, VoiceState } from "discord.js";
export default {
  name: "voiceStateUpdate",
  run: async (oldState: VoiceState, newState: VoiceState) => {
    const { channel, member } = newState;
    const { channel: oldChannel, member: oldMember } = oldState;

    if (!member?.id) return;
    if (oldChannel?.id === channel?.id) return;

    const db = database("SQUADS");
    const guildSettings = await db
      .collection("guildSettings")
      .findOne({ "guild.id": member?.guild.id });
    const interactionKey =
      channel?.id && !oldChannel?.id
        ? "join"
        : !channel?.id && oldChannel?.id
          ? "leave"
          : "move";
    if (interactionKey === "join" || interactionKey === "move") {
      if (channel?.id === (guildSettings?.guild?.creationChannel as string)) {
        const newChannel = await channel.guild.channels.create({
          name: "RANKED",
          type: ChannelType.GuildVoice,
          parent: channel!.parent,
          userLimit: 5,
        });

        member?.voice.setChannel(newChannel).catch(() => {
          return;
        });

        newChannel.send({
          embeds: [
            await createSettingsEmbed({
              creation: {
                member: member!,
                timestamp: new Date().getTime() / 1000,
              },
            }),
          ],
          components: [await createSettingsButtons()],
        });

        const profile = await database("SQUADS")
          .collection("profiles")
          .findOne({ "user.id": member?.id });
        const gameProfile = await database("SQUADS")
          .collection("gameProfiles")
          .findOne({ "profile.profile_id": profile?.settings?.gameId });

        if (
          profile?.settings.platform &&
          profile?.settings.region
        ) {
          setTimeout(() => {
            const shortPlatformName = {
              "uplay": "PC",
              "psn": "PSN",
              "xbl": "XBOX"
            }[profile?.settings?.platform as string];
            if (
              gameProfile?.current_season_records?.ranked?.rank?.id !==
              undefined
            ) {
              const name = `${shortPlatformName}-${profile.settings.region
                }丨${RankTranslate({
                  id: gameProfile?.current_season_records?.ranked?.rank?.id,
                })?.name
                }`;
              newChannel.setName(name?.toUpperCase()).catch(() => {
                return;
              });
            } else {
              const name = `${shortPlatformName}-${profile.settings.region}丨RANKED`;
              newChannel.setName(name?.toUpperCase()).catch(() => {
                return;
              });
            }
          }, 1000);
        }
      }
    }

    if (interactionKey === "leave" || interactionKey === "move") {
      if (
        oldChannel?.id !== (guildSettings?.guild?.creationChannel as string)
      ) {
        if (oldChannel?.members.size === 0) {
          const db = database("SQUADS");
          const logsCollection = db.collection("logs");
          const dbVoiceChannel = await logsCollection.findOne({
            "channel.id": oldChannel?.id,
            type: "vc",
          });

          if (!dbVoiceChannel?.channel?.static) {
            await logsCollection.updateOne({
              "channel.id": oldChannel?.id,
              type: "vc",
            }, {
              $set: {
                archivedAt: new Date()
              }
            })
            oldChannel?.delete();
          }
        }
      }
    }
  },
};
