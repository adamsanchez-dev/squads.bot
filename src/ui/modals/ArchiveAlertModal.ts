import { TextInputStyle } from 'discord.js'
import { Modal } from 'ui/modals/Modal'

export function ArchiveAlertModal() {
  return Modal({
    modal: {
      customId: "archive-alert",
      title: "Archivar alerta"
    },
    inputs: [
      {
        customId: "resolution",
        label: "Resumen",
        placeholder: "Haz un breve resumen de la alerta y de la solución.",
        style: TextInputStyle.Paragraph,
        max: 1000,
        min: 10,
        required: true,
      }
    ]
  })
}
