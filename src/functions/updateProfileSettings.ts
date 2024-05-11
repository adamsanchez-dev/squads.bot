import { IProfileSettings } from "interfaces/IProfile";
import { IRole } from 'interfaces/IRole'
import ProfileSchema from "models/ProfileSchema";

export const updateProfileSettings = async ({
  profileId,
  settings,
}: {
  profileId: string;
  settings?: IProfileSettings;
}) => {
  const profileRecord = await ProfileSchema.findOne({ profileId: profileId });

  if (!profileRecord) {
    throw new Error("Profile not found");
  }

  const updates: Record<string, IRole> = {};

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
