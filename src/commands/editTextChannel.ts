import { SlashCommandBuilder } from "@discordjs/builders";
import {
  ChannelType,
  ChatInputCommandInteraction,
  CommandInteraction,
  Events,
  PermissionsBitField,
} from 'discord.js'
import { IGuild } from 'interfaces/IGuild'
import { ITextChannel } from 'interfaces/ITextChannel'
import GuildSchema from "models/GuildSchema";
import TextChannelSchema from "models/TextChannelSchema";

async function updateDataType(
  guildRecord: IGuild,
  textChannelRecord: ITextChannel,
  interaction: ChatInputCommandInteraction,
  actionChannelType: "timeoutNotificationsChannel" | "banNotificationsChannel" | "alertsChannel",
  actionType: string,
) {
  const updateData = {
    $pull: {
      protectedTextChannels: guildRecord?.[actionChannelType],
    },
    [actionChannelType]: textChannelRecord.id,
    ...(guildRecord?.alertsChannel?.channelId === textChannelRecord?.channelId && { alertsChannel: null }),
    ...(guildRecord?.banNotificationsChannel?.channelId === textChannelRecord?.channelId && { banNotificationsChannel: null }),
    ...(guildRecord?.timeoutNotificationsChannel?.channelId === textChannelRecord?.channelId && { timeoutNotificationsChannel: null }),
  };

  await GuildSchema.findOneAndUpdate({ _id: guildRecord.id }, updateData, {
    new: true,
    multi: true,
  }).then(async () => {
    await GuildSchema.findOneAndUpdate({
      $addToSet: {
        protectedTextChannels: textChannelRecord.id,
      },
    });
  });

  await interaction.reply({
    ephemeral: true,
    content: `El tipo del canal ${interaction.options.get("canal")?.channel} ha sido cambiado a: \`${actionType}\``,
  });
}

export default {
  name: Events.InteractionCreate,
  data: new SlashCommandBuilder()
    .setName("editar-canal-texto")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar canal de texto")
    .addChannelOption((option) =>
      option
        .setName("canal")
        .addChannelTypes(ChannelType.GuildText)
        .setDescription("Canal a editar")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("acción")
        .setDescription("Acción sobre el canal")
        .setRequired(true)
        .addChoices(
          { name: "Convertir en canal de Alertas", value: "alerts" },
          {
            name: "Convertir en canal de Notificaciones baneos",
            value: "notifications-ban",
          },
          {
            name: "Convertir en canal de Notificaciones aislamientos",
            value: "notifications-timeout",
          },
          { name: "Convertir en canal Neutro", value: "neutral" },
          { name: "Borrar canal", value: "delete" },
        ),
    ),
  async run(interaction: ChatInputCommandInteraction) {
    try {
      const channelOption = interaction.options.get("canal")?.channel;
      const actionOption = interaction.options.get("acción")?.value;
      const isDelete = actionOption === "delete";
      const isAlerts = actionOption === "alerts";
      const isBanNotifications = actionOption === "notifications-ban";
      const isTimeoutNotifications = actionOption === "notifications-timeout";
      const isNeutral = actionOption === "neutral";

      const guildRecord = await GuildSchema.findOne({
        guildId: interaction.guild?.id,
      }).populate(["entryChannel", "alertsChannel", "banNotificationsChannel", "timeoutNotificationsChannel"])

      if (!guildRecord) {
        console.log("Guild not found.");
        return;
      }

      const textChannelRecord = await TextChannelSchema.findOneAndUpdate(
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

      if (isDelete) {
        await interaction?.guild?.channels
          .delete(channelOption?.id as string)
          .catch();

        await interaction.reply({
          ephemeral: true,
          content: `El canal ${channelOption?.name} ha sido eliminado`,
        });
        return;
      }

      if (isNeutral) {
        const updateData = {
          $pull: {
            protectedTextChannels: textChannelRecord.id,
          },
          ...(guildRecord?.alertsChannel?.channelId === channelOption?.id && { alertsChannel: null }),
          ...(guildRecord?.banNotificationsChannel?.channelId  === channelOption?.id && { banNotificationsChannel: null }),
          ...(guildRecord?.timeoutNotificationsChannel?.channelId === channelOption?.id && { timeoutNotificationsChannel: null }),
        };

        await GuildSchema.findOneAndUpdate(
          { _id: guildRecord.id },
          updateData,
          {
            new: true,
            multi: true,
          },
        );

        await interaction.reply({
          ephemeral: true,
          content: `El tipo del canal ${channelOption} ha sido cambiado a: \`Neutro\``,
        });
        return;
      }

      if (isAlerts) {
        await updateDataType(
          guildRecord,
          textChannelRecord,
          interaction,
          "alertsChannel",
          "Alertas",
        );
        return;
      }

      if (isBanNotifications) {
        await updateDataType(
          guildRecord,
          textChannelRecord,
          interaction,
          "banNotificationsChannel",
          "Notificaciones baneos",
        );
        return;
      }

      if (isTimeoutNotifications) {
        await updateDataType(
          guildRecord,
          textChannelRecord,
          interaction,
          "timeoutNotificationsChannel",
          "Notificaciones aislamientos",
        );
        return;
      }
    } catch (err) {
      console.error(`Error occurred while processing command: ${err}`);
      await interaction.reply({
        ephemeral: true,
        content:
          "An error occurred while processing your command. Try again later.",
      });
    }
  },
};
