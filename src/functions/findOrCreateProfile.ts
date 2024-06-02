import { GuildMember, User } from 'discord.js'
import { IProfile } from "interfaces/IProfile";
import ProfileSchema from "models/ProfileSchema";

export async function findOrCreateProfile(profile: IProfile | GuildMember | User, guildId: string) {
  let avatar;
  let username;
  let isBot;
  let profileId;
  if (profile instanceof GuildMember) {
    avatar = profile.user.avatar;
    username = profile.user.username;
    isBot = profile.user.bot;
    profileId = profile.user.id;
  } else if (profile instanceof User) {
    avatar = profile.avatar;
    username = profile.username;
    isBot = profile.bot;
    profileId = profile.id;
  } else {
    avatar = profile.avatar;
    username = profile.username;
    isBot = profile.bot;
    profileId = profile.profileId;
  }

  const existingProfile = await ProfileSchema.findOne({ profileId: profileId });

  let pushToDisplayNameHistory = {};
  let pushToUsernameHistory = {};

  if (existingProfile) {
    const mostRecentDisplayNameHistory = existingProfile.displayNameHistory[existingProfile.displayNameHistory.length - 1];
    if (!mostRecentDisplayNameHistory || mostRecentDisplayNameHistory.name !== profile.displayName) {
      pushToDisplayNameHistory = { $push: { displayNameHistory: { name: profile.displayName } } };
    }

    const mostRecentUsernameHistory = existingProfile.usernameHistory[existingProfile.usernameHistory.length - 1];
    if (!mostRecentUsernameHistory || mostRecentUsernameHistory.name !== username) {
      pushToUsernameHistory = { $push: { usernameHistory: { name: username } } };
    }
  } else {
    pushToDisplayNameHistory = { displayNameHistory: { name: profile.displayName } };
    pushToUsernameHistory = { usernameHistory: { name: username } };
  }

  const updatedProfile = await ProfileSchema.findOneAndUpdate(
    { profileId: profileId },
    {
      $setOnInsert: {
        avatar,
        bot: isBot,
        voiceChannelTime: {
          time: 0,
          timestamp: Date.now(),
        },
      },
      $set: {
        displayName: profile.displayName,
        username: username,
      },
      $addToSet: {guilds: guildId},
      ...pushToDisplayNameHistory,
      ...pushToUsernameHistory
    },
    {
      new: true,
      upsert: true,
    }
  )?.populate(["settings.platform", "settings.region"]);

  return updatedProfile;
}
