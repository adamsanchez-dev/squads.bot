import { ActionRowBuilder, ModalActionRowComponentBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from "discord.js";

export async function EmergencyModal() {
  return new ModalBuilder()
    .setCustomId("emergency-submit")
    .setTitle("Solicitar soporte")
    .addComponents(
      new ActionRowBuilder<ModalActionRowComponentBuilder>()
        .addComponents(
          new TextInputBuilder()
            .setCustomId("emergency-reason")
            .setLabel("Motivo")
            .setPlaceholder("¿En que te podemos ayudar?")
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(40)
            .setMaxLength(1000)
        )
    );
} 