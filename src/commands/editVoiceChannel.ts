import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChannelType,
  ChatInputCommandInteraction,
  CommandInteraction,
  Events,
  PermissionsBitField,
} from "discord.js";

import GuildSchema from "models/GuildSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { Schema } from "mongoose";

async function updateData(
  entry: boolean,
  guildRecordId: Schema.Types.ObjectId,
  voiceChannelRecordId: Schema.Types.ObjectId,
) {
  await GuildSchema.findOneAndUpdate(
    { _id: guildRecordId },
    {
      $addToSet: { protectedVoiceChannels: voiceChannelRecordId },
      ...(entry && { entryChannel: voiceChannelRecordId }),
    },
  );
}

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("editar-canal-voz")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar canal de voz")
    .addChannelOption((option) =>
      option
        .setName("canal")
        .addChannelTypes(ChannelType.GuildVoice)
        .setDescription("Canal a editar")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("acción")
        .setDescription("Acción sobre el canal")
        .setRequired(true)
        .addChoices(
          { name: "Convertir en canal Permanente", value: "permanent" },
          {
            name: "Convertir en canal Temporal",
            value: "temporary",
          },
          {
            name: "Convertir en canal de Creación de Sala",
            value: "entry",
          },
          { name: "Borrar canal", value: "delete" },
        ),
    ),
  async run(interaction: ChatInputCommandInteraction) {
    try {
      const channelOption = interaction.options.get("canal")?.channel;
      const channelType = interaction.options.get("acción")?.value;

      const guildRecord = await GuildSchema.findOne({
        guildId: interaction.guild?.id,
      }).populate(["entryChannel"])

      if (!guildRecord) {
        console.log("Guild not found.");
        return;
      }

      const voiceChannelRecord = await VoiceChannelSchema.findOneAndUpdate(
        {
          guild: guildRecord.id,
          channelId: channelOption?.id,
        },
        {
          $setOnInsert: {
            nameHistory: {
              name: channelOption?.name,
              profile: guildRecord.id,
            },
          },
        },
        {
          new: true,
          upsert: true,
        },
      );

      if (channelType === "delete") {
        await interaction.guild?.channels.cache
          .get(channelOption?.id as string)
          ?.delete();

        await interaction.reply({
          ephemeral: true,
          content: `El canal ${channelOption?.name} ha sido eliminado.`,
        });
        return;
      }

      if (channelType === "entry") {
        await GuildSchema.findOneAndUpdate(
          { _id: guildRecord.id },
          { $pull: { protectedVoiceChannels: guildRecord?.entryChannel } },
        );

        await updateData(true, guildRecord.id, voiceChannelRecord.id);

        await interaction.reply({
          ephemeral: true,
          content: `El tipo del canal ${channelOption} ha sido cambiado a: \`Creación\``,
        });
        return;
      }

      const isTemporary = channelType === "temporary";

      await GuildSchema.findOneAndUpdate(
        { _id: guildRecord.id },
        {
          ...(isTemporary
            ? { $pull: { protectedVoiceChannels: voiceChannelRecord.id } }
            : await updateData(false, guildRecord.id, voiceChannelRecord.id)),
          ...(guildRecord.entryChannel?.channelId === channelOption?.id && { entryChannel: null }),
        },
        { new: true, upsert: true },
      );

      await interaction.reply({
        ephemeral: true,
        content: `El tipo del canal ${channelOption} ha sido cambiado a: \`${channelType === "permanent" ? "Permanente" : isTemporary ? "Temporal" : "Creación"}\``,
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
