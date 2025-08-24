import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChatInputCommandInteraction,
  CommandInteraction,
  Events,
  PermissionsBitField,
  Role,
} from "discord.js";
import { updateRole } from "functions/updateRole";

async function handleError(
  interaction: CommandInteraction,
  errorMessage: string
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
    .setName("editar-rol")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar ajustes de un rol")
    .addRoleOption((option) =>
      option.setName("rol").setDescription("Rol a editar").setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("tipo")
        .setDescription("Tipo de rol")
        .addChoices(
          { name: "Plataforma", value: "platform" },
          { name: "Región", value: "region" },
          { name: "Rango", value: "rank" },
          { name: "Notificación alertas", value: "alert" }
        )
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("abreviatura")
        .setDescription("Abreviatura de rol")
        .setMinLength(2)
        .setRequired(true)
    ),
  async run(interaction: ChatInputCommandInteraction) {
    const role = interaction.options.get("rol")?.role;
    if (!role) {
      return handleError(interaction, "Rol no encontrado.");
    }

    const roleType = interaction.options.get("tipo")?.value;

    if (!roleType) {
      return handleError(interaction, "Tipo de rol no seleccionado.");
    }

    const abbreviation = (
      interaction.options.get("abreviatura")?.value as string
    ).toLowerCase();

    if (!abbreviation) {
      return handleError(interaction, "Abreviatura de rol no establecida.");
    }

    try {
      await updateRole({
        role: role as Role,
        abbreviation: abbreviation as string,
        type: roleType as string,
      });

      await interaction.reply({
        ephemeral: true,
        content: "Rol actualizado correctamente.",
      });
    } catch (err) {
      console.log(err);
      handleError(interaction, "Rol no encontrado.");
    }
  },
};
