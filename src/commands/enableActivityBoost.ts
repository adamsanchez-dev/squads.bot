import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChatInputCommandInteraction,
  CommandInteraction,
  Events,
  PermissionsBitField,
  Role,
} from "discord.js";
import { updateRole } from "functions/updateRole";
import GuildSchema from 'models/GuildSchema'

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
  .setName("boost-tiempo")
  .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
  .setDescription("Habilitar o deshabilitar boost de tiempo")
  .addStringOption((option) =>
    option
    .setName("tipo")
    .setDescription("Tipo de rol")
    .addChoices(
      { name: "Actividad voz", value: "voice-activity-boost" }
    )
    .setRequired(true),
  )
  .addNumberOption((option) =>
    option
    .setName("boost")
    .setDescription("Multiplicador de horas")
    .addChoices(
      { name: "Normal (x1)", value: 1 },
      { name: "Doble (x2)", value: 2 },
      { name: "Trible (x3)", value: 3 },
      { name: "Décuple (x10)", value: 10 }
    )
    .setRequired(true)
  ),
  async run(interaction: ChatInputCommandInteraction) {
    const boostType = interaction.options.get("tipo")?.value;

    if (!boostType) {
      return handleError(interaction, "Tipo de boost no seleccionado.");
    }

    const boostValue = interaction.options.get("boost")?.value

    if (typeof boostValue !== "number") {
      return handleError(interaction, "Boost de horas no válido.");
    }

    try {
      await GuildSchema.findOneAndUpdate({
        voiceActivityBoost: boostValue,
      })
      await interaction.reply({
        ephemeral: true,
        content: "Boost aplicado correctamente.",
      });
    } catch (err) {
      console.log(err);
      handleError(interaction, "El multiplicador no se ha aplicado correctamente.");
    }
  },
};
