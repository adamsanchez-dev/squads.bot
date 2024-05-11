import { ButtonInteraction, Events } from 'discord.js'
import { ButtonHandler } from 'handlers/handlers'

const onClick = async (interaction: ButtonInteraction) => {
  ButtonHandler({ interaction, isModalSubmit: interaction.isModalSubmit() });
};

export default {
  name: Events.InteractionCreate,
  on: true,
  run: onClick
};
