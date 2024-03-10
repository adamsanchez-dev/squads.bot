import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
export async function createSettingsButtons() {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setLabel("Solicitar soporte")
      .setCustomId("emergency-button")
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setEmoji("➕")
      .setCustomId("increase-limit-button")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setEmoji("➖")
      .setCustomId("decrease-limit-button")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setLabel("Cambiar nombre de sala")
      .setCustomId("vc-name-change-button")
      .setStyle(ButtonStyle.Secondary),
  );
}
