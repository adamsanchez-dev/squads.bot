import { Embed, EmbedType } from "ui/embeds/Embed";

export function VerificationEmbed({
  fields,
  color,
  description,
  image,
  title,
}: EmbedType) {
  return Embed({
    color: color || "#222222",
    title,
    description,
    image,
    fields: fields,
  });
}
