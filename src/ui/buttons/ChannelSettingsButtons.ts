import { ButtonStyle } from 'discord.js'
import { ButtonRow } from 'ui/buttons/ButtonRow'

export async function ChannelSettingsButtons() {
  return await ButtonRow({
    buttons: [
      {customId: "open-alert", emoji: "<:message:1237142504684519484>", style: ButtonStyle.Primary},
      {customId: "change-channel-name", emoji: "<:edit:1237143264004411443>", style: ButtonStyle.Primary},
      {customId: "increase-limit", emoji: "<:increaselimit:1237136087155998811>", style: ButtonStyle.Primary},
      {customId: "decrease-limit", emoji: "<:decreaselimit:1237136013302960168>", style: ButtonStyle.Primary}
    ],
    row: 1
  })
}