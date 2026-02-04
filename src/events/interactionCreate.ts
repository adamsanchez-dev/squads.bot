import { ButtonInteraction, Events, ModalSubmitInteraction } from 'discord.js'
import { ButtonHandler } from 'handlers/handlers'

const onClick = async (interaction: ButtonInteraction | ModalSubmitInteraction) => {
  if (interaction.isButton() || interaction.isModalSubmit()) {
    ButtonHandler({ interaction, isModalSubmit: interaction.isModalSubmit() });
  }
};

export default {
  name: Events.InteractionCreate,
  on: true,
  run: onClick
};
