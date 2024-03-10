import { CommandInteraction } from "discord.js";
import { SlashCommandBuilder } from "@discordjs/builders";

export interface ICommand extends SlashCommandBuilder {
    data: SlashCommandBuilder;
    run: (interaction: CommandInteraction) => Promise<void>;
}