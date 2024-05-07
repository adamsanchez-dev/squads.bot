import { ButtonInteraction, Client, CommandInteraction } from "discord.js";
import * as fs from "fs";
import { openAlert } from "functions/openAlert";
import * as path from "path";

async function loadHandler(
  filePath: string,
  client: Client,
  handlerAction: (handler: any, client: Client) => void,
) {
  const handler = (await import(filePath)).default;
  handlerAction(handler, client);
}

function processFilesInDirectory(
  directoryPath: string,
  client: Client,
  handlerAction: (handler: any, client: Client) => void,
) {
  const filesInDirectory = fs
    .readdirSync(directoryPath)
    .filter((file) => file.endsWith(".ts") || file.endsWith(".js"));
  for (const file of filesInDirectory) {
    const filePath = path.join(directoryPath, file);
    loadHandler(filePath, client, handlerAction);
  }
}

async function loadHandlers(
  client: Client,
  handlersFolder: string,
  handlerAction: (handler: any, client: Client) => void,
) {
  const parentDirName = path.resolve(__dirname, "../");
  const handlerDirectoryPath = path.join(parentDirName, handlersFolder);
  processFilesInDirectory(handlerDirectoryPath, client, handlerAction);
}

export const CommandHandler = (client: Client) => {
  loadHandlers(client, "commands", (command, client) => {
    client.on(command.name, async (interaction: CommandInteraction) => {
      if (
        !interaction.isCommand() ||
        interaction.commandName !== command.data.name
      )
        return;
      command.run(interaction);
    });
  });
};

export const EventHandler = (client: Client) => {
  loadHandlers(client, "events", (event, client) => {
    const eventFunction = (...args: any[]) => event.run(...args);

    if (event.once) {
      client.once(event.name, eventFunction);
    } else {
      client.on(event.name, eventFunction);
    }
  });
};

export const ButtonHandler = ({interaction}:{interaction: ButtonInteraction}) => {
  switch (interaction.customId) {
    case "open-alert":
      return openAlert(interaction)
    default:
      return null
  }
}
