import { IProfile } from "@interfaces/IProfile"
import { database } from "./database"

/**
 * 
 * @param user_id "discord user id"
 * @param settings
 */

export class Profile {
  public static async UpdateProfile(
    {
      profile
    }: {
      profile: IProfile,
    }
  ) {
    const profiles = database('SQUADS').collection('profiles')
    try {
      await profiles.updateOne({
        "user.id": profile.user.id
      }, {
        $set: {
          user: profile.user,
          ...(typeof profile?.settings?.region === 'string') && { "settings.region": profile?.settings?.region },
          ...(typeof profile?.settings?.platform === 'string') && { "settings.platform": profile?.settings?.platform },
          ...(typeof profile?.settings?.gameId === 'string') && { "settings.gameId": profile?.settings?.gameId },
          ...(typeof profile?.lastUpdateAt === 'object') && { lastUpdateAt: profile?.lastUpdateAt },
          ...(typeof profile?.lastSuccessfulUpdateAt === 'object') && { lastSuccessfulUpdateAt: profile?.lastSuccessfulUpdateAt },
        },
      }, { upsert: true })
    } catch (error) {
      console.log(error)
    }

  }
}