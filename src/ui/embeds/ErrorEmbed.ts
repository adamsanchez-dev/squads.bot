import { Embed } from 'ui/embeds/Embed'

export function ErrorEmbed({
  fields
} : {
  fields: { name: string; value: string }[];
}) {
  return Embed({
    color: "Red",
    fields: fields
  })
}