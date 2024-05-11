import { GuildMember } from 'discord.js'
import timestamp from 'functions/timestamp'
import { Embed } from 'ui/embeds/Embed'

export function ChannelSettingsEmbed({
  creator
}: {
  creator: {
    profileId: string
  }
}) {
  return Embed({
    color: "Blurple",
    title: "AJUSTES DE SALA <:settings:1237146492595081278>",
    description: "Personaliza tu sala con las siguientes opciones",
    fields: [
      {
        name: "Contactar moderación",
        value: "<:message:1237142504684519484>",
        inline: true
      },
      {
        name: "Editar nombre de sala",
        value: "<:message:1237142504684519484>",
        inline: true
      },
      {
        name: "Ajustar limite de sala",
        value: "<:increaselimit:1237136087155998811> ┃ <:decreaselimit:1237136013302960168>",
      },
      {
        name: "Creador de sala",
        value: `<@${creator.profileId}>`,
        inline: true
      },
      {
        name: "Creación de sala",
        value: timestamp({ format: "relative_time", date: new Date() }).discord_timestamp as string,
        inline: true
      },
    ],
  })
}