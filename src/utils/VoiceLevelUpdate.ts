import { database } from "@database/database";
import { Guild, GuildMember } from "discord.js";
export const VoiceLevelUpdate = async ({ miliseconds, guild, member }: { miliseconds: number, guild: Guild, member: GuildMember }) => {
  const db = database("SQUADS");
  const guildSettings = await db.collection("guildSettings").findOne({ "guild.id": guild.id });
  const levels = guildSettings?.guild?.voiceLevels;
  const add: string[] = [];

  levels?.map((level: any) => {
    member.roles.remove(level.id).catch((e) => {
      // console.log(e);
    });
    if (miliseconds / 1000 >= level?.seconds && miliseconds / 1000 < level?.secondsNextLevel) {
      add.push(level.id);
    }
  })

  if (add.length <= 0) return {
    success: true,
    level: {
      "secondsNextLevel": 3601,
      "levelNextName": "Novato 2",
      "seconds": 0,
      "id": "946154332066295870",
      "name": "Novato 3",
      "imageUrl": "https://cdn.discordapp.com/attachments/901009468807065643/999675202155856023/Novato.png"
    },
  }

  member.roles.add(
    add[add.length - 1]
  ).catch((e) => {
    // console.log(e);
  });

  return {
    success: true
  }

}; 