import { ButtonStyle } from 'discord.js'
import { ButtonRows } from 'ui/buttons/ButtonRows'

export function AlertButtons({
  isAssigned = false,
} : {
  isAssigned?: boolean
}) {
  return ButtonRows({
    buttons: [
      isAssigned ? {customId: "archive-alert", emoji: "<:upload:1241123826813763675>", style: ButtonStyle.Primary} : {customId: "assign-alert", emoji: "<:add:1241109910553624697>", style: ButtonStyle.Primary},
    ]
  })
}