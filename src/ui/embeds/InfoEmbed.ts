import { Embed } from "ui/embeds/Embed";

export function InfoEmbed({
  fields,
}: {
  fields: { name: string; value: string }[];
}) {
  return Embed({
    color: "Blurple",
    fields: fields,
  });
}
