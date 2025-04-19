import { ColorResolvable, EmbedBuilder } from "discord.js";

export type EmbedType = {
  color?: ColorResolvable;
  title?: string;
  description?: string;
  image?: string;
  thumbnail?: string;
  fields?: { name: string; value: string; inline?: boolean }[];
};

export function Embed({
  color,
  title,
  description,
  image,
  thumbnail,
  fields,
}: EmbedType) {
  // Default color to DarkGrey if not provided
  const embed = new EmbedBuilder();
  color && embed.setColor(color);
  fields && embed.addFields(...fields);
  image && embed.setImage(image);
  thumbnail && embed.setThumbnail(thumbnail);
  title && embed.setTitle(title);
  description && embed.setDescription(description);

  return embed;
}
