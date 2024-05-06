import { ColorResolvable, EmbedBuilder } from 'discord.js'

export const BasicEmbed = async ({
  color,
  title,
  description,
  image,
  fields
}:{
  color: ColorResolvable;
  title: string;
  description: string;
  image?: string;
  fields: { name: string; value: string }[];
}) => {
  const embed = new EmbedBuilder()
  .setColor(color)
  .setTitle(title)
  .setDescription(description)
  .addFields(
    ...fields
  )

  image && embed.setImage(image)

  return embed
}