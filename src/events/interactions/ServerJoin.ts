import { Profile } from "@database/Profile";
import { GuildMember } from "discord.js";

export default {
  name: 'guildMemberAdd',
  run: async (member: GuildMember) => {
    const user = member.user;

    try {
      await Profile.UpdateProfile({
        profile: {
          user: user,
          lastUpdateAt: new Date(),
          lastSuccessfulUpdateAt: new Date()
        }
      });
    } catch (error) {
      console.log(error);
    }
  }
};
