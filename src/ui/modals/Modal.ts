import {
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js'

export function Modal({
  modal,
  inputs
}:{
  modal: {
    customId: string;
    title: string;
  },
  inputs: {
    customId: string;
    label: string;
    style: TextInputStyle;
    max: number;
    min: number;
    required: boolean;
    placeholder?: string;
  }[]
}) {
  const components = inputs.map(input => {
    return new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
      .setCustomId(input.customId)
      .setLabel(input.label)
      .setMaxLength(input.max)
      .setMinLength(input.min)
      .setRequired(input.required)
      .setStyle(input.style)
      .setPlaceholder(input?.placeholder || "")
    );
  })

  return new ModalBuilder()
  .setCustomId(modal.customId)
  .setTitle(modal.title)
  .addComponents([...components])
}