import { TextInputStyle } from 'discord.js'
import { Modal } from 'ui/modals/Modal'

export function OpenAlertModal() {
  return Modal({
    modal: {
      customId: "open-alert",
      title: "Crear alerta"
    },
    inputs: [
      {
        customId: "reason",
        label: "Motivo",
        placeholder: "Motivo",
        style: TextInputStyle.Paragraph,
        max: 1000,
        min: 10,
        required: true,
      }
    ]
  })
}
