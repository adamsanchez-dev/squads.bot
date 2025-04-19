import createChannel from "commands/createChannel";
import editActivityRole from "commands/editActivityRole";
import editRole from "commands/editRole";
import editTextChannel from "commands/editTextChannel";
import editVoiceChannel from "commands/editVoiceChannel";
import embedGeneration from "commands/embedGeneration";
import enableActivityBoost from "commands/enableActivityBoost";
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
    embedGeneration,
  ];
  try {
    const resolvedCommands = await Promise.all(
      commands.map((command) => command.data)
    );

    await client.application?.commands.set(resolvedCommands);
    return "Commands updated!";
  } catch (error) {
    console.error(error);
  }
};
