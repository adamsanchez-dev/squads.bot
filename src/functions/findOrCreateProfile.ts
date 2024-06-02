import { GuildMember } from 'discord.js'
import ProfileSchema from "models/ProfileSchema";

export async function findOrCreateProfile(profile: GuildMember, guildId: string) {
  const avatar = profile.user.avatar;
  const username = profile.user.username;
  const isBot = profile.user.bot;
  const profileId = profile.user.id;
  const joinedAt = profile.joinedTimestamp;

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
        joinedAt: joinedAt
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
