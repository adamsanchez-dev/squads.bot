import { IGameProfile } from "interfaces/IGameProfile";
import GameProfileSchema from "models/GameProfileSchema";
import ProfileSchema from "models/ProfileSchema";

async function updateGameProfile(profile: IGameProfile) {
  return GameProfileSchema.findOneAndUpdate(
    { profileId: profile.profileId },
    {
      $set: {
        userId: profile.userId,
        displayName: profile.displayName,
        platform: profile.platform,
        level: profile.level,
        seasonalRecords: profile.seasonalRecords,
        displayNameHistory: profile.displayNameHistory,
      },
    },
    { new: true, upsert: true }
  );
}

async function updateOrAddGameProfileToUser(
  discordProfileId: string,
  profileId: string
) {
  const updateTimestampResult = await ProfileSchema.findOneAndUpdate(
    {
      profileId: discordProfileId,
      "settings.gameProfiles.profileId": profileId,
    },
    {
      $set: {
        "settings.gameProfiles.$.timestamp": new Date(),
      },
    },
    { new: true }
  );

  if (!updateTimestampResult) {
    await ProfileSchema.findOneAndUpdate(
      { profileId: discordProfileId },
      {
        $addToSet: {
          "settings.gameProfiles": {
            profileId,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }
}

export async function findOrCreateGameProfile({
  profile,
  discordProfileId,
}: {
  profile: IGameProfile;
  discordProfileId: string;
}) {
  const updatedGameProfile = await updateGameProfile(profile);
  await updateOrAddGameProfileToUser(
    discordProfileId,
    updatedGameProfile.profileId
  );
  return updatedGameProfile;
}
