import { TextInputStyle } from 'discord.js'
import { Modal } from 'ui/modals/Modal'

export function ChangeChannelNameModal() {
  return Modal({
    modal: {
      customId: "change-channel-name",
      title: "Cambiar nombre de sala"
    },
    inputs: [
      {
        customId: "name",
        label: "Nombre",
        placeholder: "Nombre",
        style: TextInputStyle.Short,
        max: 24,
        min: 3,
        required: true,
      }
    ]
  })
}
