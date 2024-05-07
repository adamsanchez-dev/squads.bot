import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

export async function ButtonRows({
  buttons
}: {
  buttons: {
    customId: string;
    label?: string;
    style: ButtonStyle;
    emoji?: string;
  }[]
}) {
  const rows: ActionRowBuilder<ButtonBuilder>[] = [];
  for (let i = 0; i < buttons.length; i += 4) {
    const slice = buttons.slice(i, i + 4);
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      ...slice.map((button) => {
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
    rows.push(row);
  }
  return rows;
}