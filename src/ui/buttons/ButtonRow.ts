import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
export async function ButtonRow({
buttons
}: {
buttons: {
  customId: string;
  label?: string;
  style: ButtonStyle;
  emoji?: string;
}[]
}) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
  ...buttons.map((button) => {
     const builder = new ButtonBuilder()
      .setCustomId(button.customId)
      .setStyle(button.style)

    if (button.label) {
      builder.setLabel(button.label)
    }

      if (button.emoji) {
        builder.setEmoji(button.emoji)
      }
      return builder
    })
  );
}