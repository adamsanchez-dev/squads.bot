import { ButtonStyle } from 'discord.js'
import { ButtonRows } from 'ui/buttons/ButtonRows'

export function AlertButtons() {
  return ButtonRows({
    buttons: [
      {customId: "delete-alert", emoji: "<:trash:1238818176398131271>", style: ButtonStyle.Danger},
    ]
  })
}