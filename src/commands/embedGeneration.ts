import { SlashCommandBuilder } from "@discordjs/builders";
import { ChatInputCommandInteraction, CommandInteraction, Events, PermissionsBitField } from "discord.js";
import { VerificationButtons } from "ui/buttons/VerificationButtons";
import { VerificationEmbed } from "ui/embeds/VerificationEmbed";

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
    .setName("generar-panel")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Envía un mensaje tipo embed")
    .addStringOption((option) =>
      option
        .setName("tipo")
        .setDescription("Tipo de panel")
        .addChoices({ name: "Verfificación", value: "verification" })
        .setRequired(true)
    ),
  async run(interaction: ChatInputCommandInteraction) {
    const panelType = interaction.options.get("tipo")?.value;

    if (!panelType) {
      return handleError(interaction, "Tipo de panel no seleccionado.");
    }

    try {
      await interaction.reply({
        embeds: [
          VerificationEmbed({
            title: `Bienvenid@ a ${interaction.guild?.name}`,
            description:
              "Para tener una mejor experiencia en el servidor, debes enlazar tu cuenta de Discord con tu cuenta de juego.",
            fields: [
              {
                name: "1. Click en el botón de VERIFICACIÓN",
                value:
                  "Para enlazar tu cuenta de juego, debes hacer click en el botón de verificación.",
              },
              {
                name: "2. Introduce tu nombre de usuario",
                value:
                  "Este nombre de usuario debe ser idéntico al que usas en el juego.",
              },
              {
                name: "¿Tienes problemas para verificarte?",
                value:
                  "Puedes contactar con nosotros desde el canal de <#926813873242267738>",
              },
            ],
          }),
        ],
        components: VerificationButtons(),
      });
    } catch (err) {
      console.log(err);
      handleError(interaction, "Error al generar el panel.");
    }
  },
};
