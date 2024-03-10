import { ActionRowBuilder, ModalActionRowComponentBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from "discord.js";

export async function VoiceChannelNameModal() {
  return new ModalBuilder()
    .setCustomId("vc-name-submit")
    .setTitle("Cambiar nombre de sala")
    .addComponents(
      new ActionRowBuilder<ModalActionRowComponentBuilder>()
        .addComponents(
          new TextInputBuilder()
            .setCustomId("vc-name")
            .setLabel("Nuevo nombre de sala")
            .setPlaceholder("¿Como quieres que se llame tu sala?")
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(3)
            .setMaxLength(20)
        )
    );
} 