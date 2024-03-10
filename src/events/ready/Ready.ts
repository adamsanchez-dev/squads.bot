import { Commands } from "@src/Commands";
import messageDelete from "@src/api/DELETE/messages";
import userBan from "@src/api/POST/ban";
import userWarning from "@src/api/POST/warning";
import { Client } from "discord.js";
import express from "express";
export default {
  name: 'ready',
  once: true,
  run: async (client: Client) => {
    try {
      await client.application?.commands.set(Commands.map(command => command.data));
    } catch (error) {
      console.error(error);
    }

    const app = express();

    app.delete('/api/delete', async (req, res) => {
      const { type, channelId, messageId } = req.headers;
      if (!type) return res.status(400).json({ error: "Missing type header." });
      if (type === "message") {
        messageDelete({ req, res, channelId: channelId as string, messageId: messageId as string });
      }
    });

    app.post('/api/post', async (req, res) => {
      const { type, users, manager, rule, note, message, time, timestamp } = JSON.parse(req.headers.data as string);
      if (!type) return res.status(400).json({ error: "Missing type header." });
      if (type === "ban") {
        userBan({ req, res, users, manager, rule, note, message, timestamp });
      }
      if (type === "warning") {
        userWarning({ req, res, users, manager, rule, note, message, time, timestamp });
      }
    });

    app.listen(3010, () => console.log(`App listening at http://localhost:3010`));

    let guildMembers = 0;
    const guildTableData = client.guilds.cache.map(guild => {
      guildMembers += guild.memberCount;
      return {
        "Guild name": guild.name,
        "Guild id": guild.id,
        "Guild channels": guild.channels.cache.size,
        "Guild members": guild.memberCount
      }
    });
    // console.table(guildTableData, ["Guild name", "Guild id", "Guild channels", "Guild members"]);
    console.table([{
      "Client name": client.user?.username.replace(/\p{Emoji}/gu, ''),
      "Client discriminator": client.user?.discriminator,
      "Client id": client.user?.id,
      "Client commands": client.application?.commands.cache.size,
      "Total guilds": client.guilds.cache.size,
      "Total channels": client.channels.cache.size,
      "Total members": guildMembers
    }], ["Client name", "Client discriminator", "Client id", "Client commands", "Total guilds", "Total channels", "Total members"]);

    // Abandon every server that is not the main server
    client.guilds.cache.forEach(guild => {
      if (guild.id !== process.env.GUILD_R6_ID) {
        guild.leave();
      }
    });
  }
};