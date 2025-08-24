import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChannelType,
  ChatInputCommandInteraction,
  CommandInteraction,
  Events,
  PermissionsBitField,
} from "discord.js";

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("crear-canal")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Crear un canal")
    .addStringOption((option) =>
      option
        .setName("tipo")
        .setDescription("Tipo de canal")
        .addChoices(
          { name: "Texto", value: "text" },
          { name: "Voz", value: "voice" },
        )
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("nombre")
        .setDescription("Nombre del canal")
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName("categoría")
        .addChannelTypes(ChannelType.GuildCategory)
        .setDescription("Categoria del canal"),
    ),
  async run(interaction: ChatInputCommandInteraction) {
    try {
      const channelType = interaction.options.get("tipo")?.value;
      const channelName = interaction.options.get("nombre")?.value as string;
      const channelCategory = interaction.options.get("categoría")?.channel;

      const newChannel = await interaction.guild?.channels.create({
        name: channelName,
        type:
          channelType === "text"
            ? ChannelType.GuildText
            : ChannelType.GuildVoice,
        parent: channelCategory?.id,
      });

      await interaction.reply({
        ephemeral: true,
        content: `Canal de \`${channelType === "text" ? "texto" : "voz"}\` creado: ${channelCategory ? `${channelCategory.name + "/"}` : ""}${newChannel}`,
      });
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
