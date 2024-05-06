import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
export async function BasicButtonRow({
buttons
}: {
buttons: {
  customId: string;
  label: string;
  style: ButtonStyle
}[]
}) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
  ...buttons.map((button) => {
     return new ButtonBuilder()
      .setCustomId(button.customId)
      .setLabel(button.label)
      .setStyle(button.style)
    })
  );
}