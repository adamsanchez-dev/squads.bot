import { SlashCommandBuilder } from "@discordjs/builders";
import { CommandInteraction, Events, PermissionsBitField } from "discord.js";
import { getGameProfile } from "functions/getGameProfile";

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("buscar-perfil-juego")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Buscar perfil de juego de un miembro")
    .addStringOption((option) =>
      option
        .setName("plataforma")
        .setDescription("Plataforma del perfil")
        .addChoices(
          { name: "PC", value: "uplay" },
          { name: "PlayStation", value: "psn" },
          { name: "Xbox", value: "xbl" }
        )
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("nombre")
        .setDescription("Nombre del perfil")
        .setRequired(true)
    ),
  async run(interaction: CommandInteraction) {
    try {
      const platform = interaction.options.get("plataforma")?.value as string;
      const username = interaction.options.get("nombre")?.value as string;

      await interaction.deferReply({
        ephemeral: true,
      });

      const gameProfile = await getGameProfile({
        platform,
        username,
      });

      if (!gameProfile) {
        await interaction.editReply({
          content: "Perfil no encontrado.",
        });
      } else {
        await interaction.editReply({
          content: `Perfil encontrado: ${gameProfile?.displayName}`,
        });
      }
    } catch (err) {
      console.error(`Error occurred while processing command: ${err}`);
      await interaction.reply({
        ephemeral: true,
        content:
          "An error occurred while processing your command. Please try again later.",
      });
    }
  },
};
