import {
  ButtonInteraction,
  Client,
  ClientEvents,
  CommandInteraction,
  ModalSubmitInteraction,
  VoiceChannel,
} from "discord.js";
import * as fs from "fs";
import { channelLimitEdit } from "functions/channelLimitEdit";
import { channelNameEdit } from "functions/channelNameEdit";
import { handleAlert } from "functions/handleAlert";
import { handleVerification } from "functions/handleVerification";
import * as path from "path";
import { ErrorEmbed } from "ui/embeds/ErrorEmbed";

interface Handler {
  name: string;
  run: Function;
  once?: boolean;
  data?: {
    name: string;
  };
}

async function loadHandler(
  filePath: string,
  client: Client,
  handlerAction: (handler: Handler, client: Client) => void
) {
  const handler = (await import(filePath)).default;
  handlerAction(handler, client);
}

function processFilesInDirectory(
  directoryPath: string,
  client: Client,
  handlerAction: (handler: Handler, client: Client) => void
) {
  const filesInDirectory = fs
    .readdirSync(directoryPath)
    .filter(
      (file) =>
        (file.endsWith(".ts") || file.endsWith(".js")) && !file.endsWith(".old")
    );
  for (const file of filesInDirectory) {
    const filePath = path.join(directoryPath, file);
    loadHandler(filePath, client, handlerAction);
  }
}

async function loadHandlers(
  client: Client,
  handlersFolder: string,
  handlerAction: (handler: Handler, client: Client) => void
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
        interaction.commandName !== command?.data?.name
      )
        return;
      command.run(interaction);
    });
  });
};

export const EventHandler = (client: Client) => {
  loadHandlers(client, "events", (event, client) => {
    const eventFunction = (...args: ClientEvents[]) => event.run(...args);

    if (event.once) {
      client.once(event.name, eventFunction);
    } else {
      client.on(event.name, eventFunction);
    }
  });
};

export const ButtonHandler = async ({
  interaction,
  isModalSubmit,
}: {
  interaction: ButtonInteraction | ModalSubmitInteraction;
  isModalSubmit: boolean;
}) => {
  // Verificación de canal de voz solo para interacciones que requieren estar en un canal de voz
  // Las verificaciones pueden hacerse desde cualquier canal
  const requiresVoiceChannel = [
    "open-alert",
    "archive-alert",
    "assign-alert",
    "change-channel-name",
    "increase-limit",
    "decrease-limit",
  ].includes(interaction.customId);

  if (requiresVoiceChannel) {
    const channel = (await interaction.channel?.fetch()) as VoiceChannel;
    const isMemberInChannel = channel.members.get(
      interaction?.member?.user?.id as string
    );

    if (!isMemberInChannel) {
      return interaction.reply({
        embeds: [
          ErrorEmbed({
            fields: [
              {
                name: "Error",
                value: "No eres miembro de esta sala",
              },
            ],
          }),
        ],
        ephemeral: true,
      });
    }
  }

  switch (interaction.customId) {
    case "open-alert":
    case "archive-alert":
    case "assign-alert":
      return handleAlert({ interaction, isModalSubmit });
    case "change-channel-name":
      return channelNameEdit({ interaction, isModalSubmit });
    case "increase-limit":
    case "decrease-limit":
      // Estos casos solo pueden ser ButtonInteraction, no ModalSubmitInteraction
      if (interaction.isButton()) {
        return channelLimitEdit({ interaction });
      }
      return null;
    case "open-verification":
    case "submit-verification":
      return handleVerification({ interaction, isModalSubmit });
    default:
      return null;
  }
};
