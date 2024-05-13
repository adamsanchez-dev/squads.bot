import createChannel from "commands/createChannel";
import editRole from "commands/editRole";
import editActivityRole from "commands/editActivityRole";
import editTextChannel from "commands/editTextChannel";
import editVoiceChannel from "commands/editVoiceChannel";
import enableActivityBoost from 'commands/enableActivityBoost'
import sync from "commands/sync";
import { Client } from "discord.js";

export const updateSlashCommands = async (client: Client) => {
  const commands = [
    editVoiceChannel,
    editTextChannel,
    createChannel,
    editRole,
    editActivityRole,
    enableActivityBoost,
    sync,
  ];
  try {
    const resolvedCommands = await Promise.all(commands.map((command) => command.data));

    await client.application?.commands.set(resolvedCommands);
    return "Commands updated!";
  } catch (error) {
    console.error(error);
  }
};
