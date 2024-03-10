import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
export async function createSupportButton() {
    return new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
            .setLabel("Ir a soporte")
            .setStyle(ButtonStyle.Link)
            .setURL("https://squads.es")
    );
}
