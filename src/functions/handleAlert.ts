import dayjs from 'dayjs'
import { ButtonInteraction, ModalSubmitInteraction, TextChannel } from 'discord.js'
import timestamp from 'functions/timestamp'
import { IProfile } from 'interfaces/IProfile'
import { IVoiceChannel } from 'interfaces/IVoiceChannel'
import AlertHistoricSchema from 'models/AlertHistoricSchema'
import GuildSchema from 'models/GuildSchema'
import ProfileSchema from 'models/ProfileSchema'
import VoiceChannelSchema from 'models/VoiceChannelSchema'
import { AlertButtons } from 'ui/buttons/AlertButtons'
import { AlertEmbed } from 'ui/embeds/AlertEmbed'
import { ArchiveAlertModal } from 'ui/modals/ArchiveAlertModal'
import {OpenAlertModal} from 'ui/modals/OpenAlertModal'

export const handleAlert = async ({
  interaction,
  isModalSubmit
}: {
  interaction: ButtonInteraction | ModalSubmitInteraction;
  isModalSubmit?: boolean;
}) => {
  if (isModalSubmit) {
    if ('fields' in interaction && interaction.isModalSubmit()) {
      if (interaction.customId === "open-alert") {
        const reason = interaction.fields.getTextInputValue('reason')

        const guildRecord = await GuildSchema.findOne({
          guildId: interaction?.guildId as string,
        }).populate(['alertsChannel', 'alertRoles']);

        const profleRecord = await ProfileSchema.findOne({
          profileId: interaction?.member?.user?.id as string,
        });

        const voiceChannelRecord = await VoiceChannelSchema.findOne({
          channelId: interaction?.channel?.id as string,
        })

        const alertsChannel = interaction.guild?.channels?.cache.get(guildRecord?.alertsChannel?.channelId as string) as TextChannel

        alertsChannel?.send({
          content: `>>> ${guildRecord?.alertRoles.map(role => `<@&${role.roleId}>`).join(' ')}`,
          embeds: [AlertEmbed({})],
          components: AlertButtons({isAssigned: false})
        }).then(message => {
          new AlertHistoricSchema({
            alertId: message.id,
            guild: guildRecord?.id,
            channel: voiceChannelRecord?.id,
            creator: profleRecord?.id,
            reason: reason as string
          })?.save()
        })

        interaction.reply({
          content: ">>> Alerta creada, te atenderemos lo antes posible.",
          ephemeral: true
        })
      }

      if (interaction.customId === "archive-alert") {
        const resolution = interaction.fields.getTextInputValue('resolution')
        const alertId = interaction.message?.embeds?.[0]?.fields?.find(field => field.name.replace(/[^a-zA-Z ]/g, '') === "Id alerta")?.value.replace(/[^0-9]/g, '');
        const alertRecord = await AlertHistoricSchema.findOneAndUpdate(
          {
            alertId: alertId
          },
          {
            resolution: resolution as string,
            archivedAt: new Date()
          }, {
            new: true
          }
        );

        interaction.reply({
          content: !alertRecord ? ">>> No se pudo archivar la alerta, contacta con un administrador." : ">>> Alerta archivada con éxito.",
          ephemeral: true
        })
      }
    }
  } else {
    if (interaction.customId === "assign-alert") {
      const profleRecord = await ProfileSchema.findOne({
        profileId: interaction?.member?.user?.id as string,
      });
      const alertRecord = await AlertHistoricSchema.findOneAndUpdate({
        alertId: interaction.message?.id,
      },{
        assignee: profleRecord?.id,
        assignedAt: new Date(),
      }).populate(["channel", "creator", "assignee"]);
      interaction.message?.delete()
      interaction.reply({
        embeds: [AlertEmbed({
          alert: {
            id: alertRecord?.alertId as string,
            channel: alertRecord?.channel as IVoiceChannel,
            alertCreator: alertRecord?.creator as IProfile,
            reason: alertRecord?.reason as string,
          }
        })],
        components: AlertButtons({isAssigned: true}),
        ephemeral: true
      })
    }
    if ('showModal' in interaction) {
      if (interaction.customId === "open-alert") {

        const voiceChannelRecord = await VoiceChannelSchema.findOne({
          channelId: interaction?.channelId as string,
        })

        let tenMinutesAgo = dayjs().subtract(10, "minutes").toDate();
        const alertRecord = await AlertHistoricSchema.findOne({
          channel: voiceChannelRecord?.id,
          createdAt: { $gt : tenMinutesAgo }
        })

        if (alertRecord) {
          let tenMinutesLater = dayjs(alertRecord?.createdAt).add(10, "minutes").toDate();

          interaction.reply({
            content: `>>> Se ha creado una alerta hace poco desde este canal, podrás abrir otra alerta ${timestamp({date: tenMinutesLater, format: "relative_time"}).discord_timestamp}`,
            ephemeral: true
          })
        } else {
          const modal = OpenAlertModal()
          interaction.showModal(modal);
        }
      }
      if (interaction.customId === "archive-alert") {
        const modal = ArchiveAlertModal()
        interaction.showModal(modal);
      }
    }
  }
}