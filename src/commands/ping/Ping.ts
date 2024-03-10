import { SlashCommandBuilder } from "@discordjs/builders";
import { ICommand } from "@interfaces/ICommand";
import { CommandInteraction } from "discord.js";

export default {
  name: 'interactionCreate',
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Revisa si el bot está activo. LOCAL"),
  async run(interaction: CommandInteraction) {
    console.log("Pong!")
    await interaction.reply("Pong!");
  },
} as ICommand;
