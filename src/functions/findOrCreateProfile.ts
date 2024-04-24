import { GuildMember } from "discord.js";
import { IProfile } from "interfaces/IProfile";
import ProfileSchema from "models/ProfileSchema";

export async function findOrCreateProfile(profile: IProfile | GuildMember) {
  let avatar;
  let username;
  let isBot;

  if (profile instanceof GuildMember) {
    avatar = profile.user.avatar;
    username = profile.user.username;
    isBot = profile.user.bot;
  } else {
    avatar = profile.avatar;
    username = profile.username;
    isBot = profile.bot;
  }

  return await ProfileSchema.findOneAndUpdate(
    { profileId: profile.id },
    {
      $setOnInsert: {
        avatar,
        displayName: profile.displayName,
        username,
        bot: isBot,
        voiceChannelTime: {
          time: 0,
          timestamp: Date.now(),
        }
      },
    },
    {
      new: true,
      upsert: true,
    },
  );
}
