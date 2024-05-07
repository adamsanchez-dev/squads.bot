import { ButtonInteraction, Events } from 'discord.js'
import { ButtonHandler } from 'handlers/handlers'

const onClick = async (interaction: ButtonInteraction) => {
  ButtonHandler({ interaction });
};

export default {
  name: Events.InteractionCreate,
  once: true,
  run: onClick
};
