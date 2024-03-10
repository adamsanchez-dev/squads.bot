import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
export async function createEmergencyButtons({ emergencyId }: { emergencyId: string }) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setLabel("Archivar")
      .setURL(`https://admin.squads.es/emergencies/${emergencyId}`)
      .setStyle(ButtonStyle.Link),
    new ButtonBuilder()
      .setLabel("Archivar (No atendido)")
      .setCustomId("archive-late-emergency-button")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setLabel("Borrar")
      .setCustomId("delete-emergency-button")
      .setStyle(ButtonStyle.Danger),
  );
}
