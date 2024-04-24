import { Client, Events, Guild as DiscordGuild } from "discord.js";
import { updateSlashCommands } from "functions/updateSlashCommands";
import GuildSchema from "models/GuildSchema"; // provide the correct path to your Guild model

const onReady = async (client: Client) => {
  const guilds: DiscordGuild[] = client.guilds.cache.map((guild) => guild);

  for (const guild of guilds) {
    const guildId = guild.id;

    await GuildSchema.findOneAndUpdate(
      { guildId: guildId },
      {
        guildId: guildId,
        memberCount: client.guilds.cache.get(guildId)?.memberCount,
        banCount: client.guilds.cache.get(guildId)?.bans.cache.size,
        lastUpdatedAt: new Date(),
      },
      {
        new: true,
        upsert: true,
      },
    );
  }

  const updateCommands = await updateSlashCommands(client);

  console.log(updateCommands);
};

export default {
  name: Events.ClientReady,
  once: true,
  run: (client: Client) => {
    onReady(client);
  },
};
