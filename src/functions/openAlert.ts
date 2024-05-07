import { ButtonInteraction } from 'discord.js'

export const openAlert = async (interaction: ButtonInteraction) => {
  await interaction.reply({ content: "Open" })
}