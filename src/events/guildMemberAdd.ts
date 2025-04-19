import { Events, GuildMember } from "discord.js";
import ProfileSchema from "models/ProfileSchema";

export const guildMemberAddHandler = async (member: GuildMember) => {
  if (member.user.bot) return;
  await ProfileSchema.findOneAndUpdate(
    { profileId: member.id },
    {
      displayName: member.displayName,
      username: member.user.username,
      bot: member.user.bot,
      joinedAt: member.joinedTimestamp,
      $addToSet: {guilds: member.guild.id}
    },
    { new: true, upsert: true },
  );
};

export default {
  name: Events.GuildMemberAdd,
  on: true,
  run: guildMemberAddHandler,
};
