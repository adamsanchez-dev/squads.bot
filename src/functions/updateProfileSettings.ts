import { IProfileSettings } from "interfaces/IProfile";
import ProfileSchema from "models/ProfileSchema";

export const updateProfileSettings = async ({
  profileId,
  settings,
}: {
  profileId: string;
  settings?: IProfileSettings;
}) => {
  const profile = await ProfileSchema.findOne({ profileId: profileId });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const updates: Record<string, any> = {};

  if (settings?.platform) {
    updates["settings.platform"] = settings.platform;
  }

  if (settings?.region) {
    updates["settings.region"] = settings.region;
  }

  try {
    await ProfileSchema.findOneAndUpdate(
      { profileId: profileId },
      { $set: updates },
      { new: true, upsert: true },
    );
  } catch (err) {
    throw new Error("Could not update profile settings");
  }
};
