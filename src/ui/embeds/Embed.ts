import { ColorResolvable, EmbedBuilder } from 'discord.js'

export function Embed ({
  color,
  title,
  description,
  image,
  fields
}:{
  color: ColorResolvable;
  title?: string;
  description?: string;
  image?: string;
  fields?: { name: string; value: string, inline?: boolean }[];
}) {
  const embed = new EmbedBuilder()
  .setColor(color)

  fields && embed.addFields(
    ...fields
  )

  image && embed.setImage(image)
  title && embed.setTitle(title)
  description && embed.setDescription(description)

  return embed
}