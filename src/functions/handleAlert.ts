import { ButtonInteraction, GuildMember, ModalSubmitInteraction, TextChannel, VoiceChannel } from 'discord.js'
import GuildSchema from 'models/GuildSchema'
import { AlertButtons } from 'ui/buttons/AlertButtons'
import { AlertEmbed } from 'ui/embeds/AlertEmbed'
import {OpenAlertModal} from 'ui/modals/OpenAlertModal'

export const handleAlert = async ({
  interaction,
  isModalSubmit
}: {
  interaction: ButtonInteraction | ModalSubmitInteraction;
  isModalSubmit?: boolean;
}) => {
  if (isModalSubmit) {
    if ('fields' in interaction) {

      const reason = interaction.fields.fields.get('reason')?.value

      const guildRecord = await GuildSchema.findOne({
        guildId: interaction?.guildId as string,
      }).populate(['alertsChannel', 'alertRoles']);

      const alertsChannel = interaction.guild?.channels?.cache.get(guildRecord?.alertsChannel?.channelId as string) as TextChannel

      alertsChannel?.send({
        content: `>>> ${guildRecord?.alertRoles.map(role => `<@&${role.roleId}>`).join(' ')}`,
        embeds: [AlertEmbed({
          alert: {
            channel: interaction?.channel as VoiceChannel,
            alertCreator: interaction?.member as GuildMember,
            reason: reason as string
          }
        })],
        components: AlertButtons()
      })

      interaction.reply({
        content: "Alerta creada, te atenderemos lo antes posible.",
        ephemeral: true
      })
    }
  } else {
    if (interaction.customId === "delete-alert") {
      interaction.message?.delete()
    }
    if ('showModal' in interaction) {
      if (interaction.customId === "open-alert") {
        const modal = OpenAlertModal()
        interaction.showModal(modal);
      }
    }
  }
}