import { ButtonInteraction, ModalSubmitInteraction, TextChannel } from 'discord.js'
import GuildSchema from 'models/GuildSchema'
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
      }).populate('alertsChannel');

/*       const alertsChannel = interaction.guild?.channels?.cache.get(guildRecord?.alertsChannel?.channelId as string) as TextChannel
      alertsChannel?.send({
        content: reason
      }) */

      interaction.reply({
        content: "Alerta creada, te atenderemos lo antes posible.",
        ephemeral: true
      })
    }
  } else {
    if ('showModal' in interaction) {
      const modal = OpenAlertModal()
      interaction.showModal(modal);
    }
  }
}