import { creationChannelId, staticChannelIds } from "@config/config.json";
import { database } from "@database/database";
import { VoiceState } from "discord.js";
export default {
  name: "voiceStateUpdate",
  run: async (oldState: VoiceState, newState: VoiceState) => {
    const { channel, member } = newState;
    const { channel: oldChannel, member: oldMember } = oldState;

    if (!member?.id) return;
    if (oldChannel?.id === channel?.id) return;

    const isCreator = () => {
      if (channel?.id && (oldChannel?.id === creationChannelId)) {
        if (!staticChannelIds.includes(channel.id)) {
          return true;
        }
      }
      return false;
    };

    const interactionKey =
      channel?.id && !oldChannel?.id
        ? "join"
        : !channel?.id && oldChannel?.id
          ? "leave"
          : "move";

    const db = database("SQUADS");
    const logsCollection = db.collection("logs");
    const profilesCollection = db.collection("profiles");

    const dbProfile = await profilesCollection.findOne({
      "user.id": member?.id,
    });

    if (channel?.id) {
      const db_channel = await logsCollection.findOne({
        "channel.id": channel?.id,
      });
      if (db_channel) {
        logsCollection.updateOne(
          {
            "channel.id": channel?.id,
          },
          {
            $push: {
              "channel.activity.join": {
                profile: {
                  user: oldMember?.user,
                  settings: {
                    region: dbProfile?.settings.region || null,
                    platform: dbProfile?.settings.platform || null,
                    gameId: dbProfile?.settings.gameId || null,
                  },
                },
                timestamp: new Date(),
              },
            },
          }
        );
      } else {
        let channelName = channel?.name;
        if (dbProfile?.settings?.platform && dbProfile?.settings?.region) {
          const shortPlatformName = {
            "uplay": "PC",
            "psn": "PSN",
            "xbl": "XBOX"
          }[dbProfile?.settings?.platform as string];
          channelName = `${shortPlatformName}-${dbProfile?.settings?.region.toUpperCase()}丨RANKED`;
        }
        logsCollection.insertOne({
          channel: {
            id: channel?.id,
            name: staticChannelIds.includes(channel?.id) ? channel?.name : channelName,
            static: staticChannelIds.includes(channel?.id),
            ...(isCreator() && {
              creator: {
                profile: {
                  user: oldMember?.user,
                  settings: {
                    region: dbProfile?.settings.region || null,
                    platform: dbProfile?.settings.platform || null,
                    gameId: dbProfile?.settings.gameId || null,
                  },
                },
              },
            }),
            parent: {
              id: channel?.parent?.id,
              name: channel?.parent?.name,
            },
            activity: {
              join: [
                {
                  profile: {
                    user: oldMember?.user,
                    settings: {
                      region: dbProfile?.settings.region || null,
                      platform: dbProfile?.settings.platform || null,
                      gameId: dbProfile?.settings.gameId || null,
                    },
                  },
                  timestamp: new Date(),
                },
              ],
            },
          },
          archivedAt: null,
          type: `vc`,
          timestamp: new Date(),
        });
      }
    }

    if (oldChannel?.id) {
      const db_channel = await logsCollection.findOne({
        "channel.id": oldChannel?.id,
      });

      if (db_channel) {
        logsCollection.updateOne(
          {
            "channel.id": oldChannel?.id,
          },
          {
            $push: {
              "channel.activity.leave": {
                profile: {
                  user: oldMember?.user,
                  settings: {
                    region: dbProfile?.settings.region || null,
                    platform: dbProfile?.settings.platform || null,
                    gameId: dbProfile?.settings.gameId || null,
                  },
                },
                timestamp: new Date(),
              },
            },
          }
        );
      }
    }

    logsCollection.insertOne({
      profile: {
        user: member.user,
        settings: {
          region: dbProfile?.settings.region || null,
          platform: dbProfile?.settings.platform || null,
          gameId: dbProfile?.settings.gameId || null,
        },
      },
      ...(interactionKey === "join" && {
        channel: { id: channel?.id, name: channel?.name },
      }),
      ...(interactionKey === "move" && {
        channel: { id: channel?.id, name: channel?.name },
        oldChannel: { id: oldChannel?.id, name: oldChannel?.name },
      }),
      ...(interactionKey === "leave" && {
        oldChannel: { id: oldChannel?.id, name: oldChannel?.name },
      }),
      type: `vc_${interactionKey}`,
      timestamp: new Date(),
    });
  },
};
