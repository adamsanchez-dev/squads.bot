import { Profile } from "@database/Profile";
import { database } from "@database/database";
import { VoiceLevelUpdate } from "@utils/VoiceLevelUpdate";
import { VoiceState } from "discord.js";
export default {
  name: "voiceStateUpdate",
  run: async (oldState: VoiceState, newState: VoiceState) => {
    const { channel, member } = newState;
    const { channel: oldChannel } = oldState;

    if (!member?.id) return;
    if (oldChannel?.id === channel?.id) return;

    const interactionKey =
      channel?.id && !oldChannel?.id
        ? "join"
        : !channel?.id && oldChannel?.id
          ? "leave"
          : "move";

    const db = database("SQUADS");
    const timeCollection = db.collection("time");

    const time = await timeCollection.findOne({
      "profile.user.id": member?.id,
    });

    if (interactionKey === "join") {
      await VoiceLevelUpdate({
        miliseconds: time?.time?.voice?.miliseconds || 0,
        guild: member?.guild,
        member,
      });
      timeCollection.updateOne(
        { "profile.user.id": member?.id },
        {
          $set: {
            profile: {
              user: member?.user,
            },
            "time.voice.join": new Date(),
            "time.voice.miliseconds": time?.time?.voice?.miliseconds || 0,
          },
        },
        { upsert: true }
      );

      // This part is not really part of time logs, but it's a good place to update the profile
      try {
        await Profile.UpdateProfile({
          profile: {
            user: member?.user,
            lastUpdateAt: new Date(),
            lastSuccessfulUpdateAt: new Date()
          }
        });
      } catch (error) {
        console.log(error);
      }
    }

    if (interactionKey === "leave") {
      timeCollection.updateOne(
        { "profile.user.id": member?.id },
        {
          $set: {
            profile: {
              user: member?.user,
            },
            time: {
              voice: {
                join: null,
                miliseconds:
                  time?.time?.voice?.miliseconds +
                  (new Date().getTime() -
                    time?.time?.voice?.join?.getTime()) || 0,
              },
            },
          },
        },
        { upsert: true }
      );
      await VoiceLevelUpdate({
        miliseconds: time?.time?.voice?.miliseconds || 0,
        guild: member?.guild,
        member,
      });
    }
  },
};
