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
    .setName("editar-rol-actividad")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar ajustes de un rol de actividad")
    .addRoleOption((option) =>
      option.setName("rol").setDescription("Rol a editar").setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("tipo")
        .setDescription("Tipo de rol")
        .addChoices({ name: "Actividad voz", value: "voice-activity" })
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("abreviatura")
        .setDescription("Abreviatura de rol")
        .setMinLength(2)
        .setRequired(true)
    )
    .addNumberOption((option) =>
      option
        .setName("horas")
        .setDescription("Horas requeridas")
        .setRequired(true)
        .setMinValue(0)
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

    const hours = interaction.options.get("horas")?.value;

    if (typeof hours !== "number") {
      return handleError(interaction, "Horas requeridas de rol no válidas.");
    }

    try {
      await updateRole({
        role: role as Role,
        abbreviation: abbreviation as string,
        levelHours: hours as number,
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
