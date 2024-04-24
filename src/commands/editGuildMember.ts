import { SlashCommandBuilder } from "@discordjs/builders";
import { CommandInteraction, Events, PermissionsBitField } from "discord.js";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { updateProfileSettings } from "functions/updateProfileSettings";

async function handleError(
  interaction: CommandInteraction,
  errorMessage: string,
) {
  try {
    await interaction.reply({
      ephemeral: true,
      content: errorMessage,
    });
  } catch (err) {
    console.error(`Error occurred while replying: ${err}`);
  }
}

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("editar-miembro")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar ajustes de un miembro")
    .addUserOption((option) =>
      option
        .setName("miembro")
        .setDescription("Miembro a editar")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("avanzado")
        .setDescription("Ajustes avanzados")
        .addChoices({ name: "Sincronizar", value: "sync" }),
    )
    .addStringOption((option) =>
      option
        .setName("plataforma")
        .setDescription("Plataforma del miembro")
        .addChoices(
          { name: "Uplay", value: "uplay" },
          { name: "PlayStation", value: "psn" },
          { name: "Xbox", value: "xbl" },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("región")
        .setDescription("Región del miembro")
        .addChoices(
          { name: "Europa", value: "eu" },
          { name: "Latino América", value: "latam" },
          { name: "Norte América", value: "na" },
        ),
    ),
  async run(interaction: CommandInteraction) {
    const guildUser = interaction.options.get("miembro")?.user;
    if (!guildUser) {
      return handleError(interaction, "Miembro no encontrado.");
    }

    const guildMember = interaction?.guild?.members.cache.get(
      guildUser.id as string,
    );

    const memberAdvancedSettings = interaction.options.get("avanzado")?.value;
    if (!memberAdvancedSettings && guildMember) {
      const memberSettings = {
        platform: interaction.options.get("plataforma")?.value as string,
        region: interaction.options.get("región")?.value as string,
      };

      try {
        await updateProfileSettings({
          profileId: guildMember.id,
          settings: memberSettings,
        });

        await interaction.reply({
          ephemeral: true,
          content: "Ajustes de miembro actualizados correctamente.",
        });
      } catch (err) {
        handleError(
          interaction,
          "Miembro no encontrado, porfavor sincroniza el miembro desde ajustes avanzados y prueba de nuevo.",
        );
      }
    } else if (guildMember) {
      try {
        await findOrCreateProfile(guildMember);
        await interaction.reply({
          ephemeral: true,
          content: "Miembro sincronizado correctamente.",
        });
      } catch (err) {
        handleError(interaction, "No se pudo guardar el perfil.");
      }
    } else {
      handleError(interaction, "Miembro no encontrado.");
    }
  },
};
