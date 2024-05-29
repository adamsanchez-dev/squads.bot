import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChannelType,
  CommandInteraction,
  CommandInteractionOptionResolver,
  Events,
  GuildMember,
  PermissionsBitField,
} from "discord.js";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import GuildSchema from "models/GuildSchema";
import TextChannelSchema from "models/TextChannelSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("sincronizar")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Sincronizar canales and miembros")
    .addSubcommand((subCommand) =>
      subCommand
        .setName("canales")
        .setDescription("Guardar todos canales en la base de datos"),
    )
    .addSubcommand((subCommand) =>
      subCommand
        .setName("miembros")
        .setDescription("Guardar todos los miembros en la base de datos"),
    ),
  async run(interaction: CommandInteraction) {
    try {
      const guildRecord = await GuildSchema.findOne({
        guildId: interaction?.guild?.id,
      });

      if (
        (
          interaction.options as CommandInteractionOptionResolver
        ).getSubcommand() === "canales"
      ) {
        const channels = await interaction?.guild?.channels.fetch();

        const profileRecord = await findOrCreateProfile(
          interaction.member as GuildMember,
          interaction.guildId as string
        );

        channels?.forEach(async (channel) => {
          if (channel?.type === ChannelType.GuildText) {
            await TextChannelSchema.findOneAndUpdate(
              {
                channelId: channel.id,
                guild: guildRecord?._id,
              },
              {
                $setOnInsert: {
                  nameHistory: {
                    name: channel.name,
                    profile: profileRecord._id,
                  },
                },
              },
              {
                new: true,
                upsert: true,
              },
            );
          }

          if (channel?.type === ChannelType.GuildVoice) {
            await VoiceChannelSchema.findOneAndUpdate(
              {
                channelId: channel.id,
                guild: guildRecord?._id,
              },
              {
                $setOnInsert: {
                  nameHistory: {
                    name: channel.name,
                    profile: profileRecord._id,
                  },
                },
              },
              {
                new: true,
                upsert: true,
              },
            );
          }
        });
        await interaction.reply({
          content: "Canales sincronizados correctamente.",
          ephemeral: true,
        });
      } else if (
        (
          interaction.options as CommandInteractionOptionResolver
        ).getSubcommand() === "miembros"
      ) {
        const members = await interaction?.guild?.members.fetch();

        members?.forEach(async (member) => {
          try {
            await findOrCreateProfile(member, interaction.guildId as string);
          } catch (err) {
            console.log(err);
          }
        });
        await interaction.reply({
          content: "Miembros sincronizados correctamente.",
          ephemeral: true,
        });
      }
    } catch (err) {
      console.error(`Error occurred while processing command: ${err}`);
      await interaction.reply({
        content:
          "An error occurred while processing your command. Please try again later.",
        ephemeral: true,
      });
    }
  },
};
