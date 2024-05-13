import {
  ActionRowBuilder,
  UserSelectMenuBuilder,
} from 'discord.js'

export function SelectMenu() {
  const userSelect = new UserSelectMenuBuilder()
  .setCustomId('users')
  .setPlaceholder('Usuarios a reportar')
  .setMinValues(1)
  .setMaxValues(10);

  return [new ActionRowBuilder<UserSelectMenuBuilder>()
  .addComponents(userSelect)];
}