import { Embed } from 'ui/embeds/Embed'

export function ChannelSettingsEmbed() {
  return Embed({
    color: "Blurple",
    title: "AJUSTES DE SALA <:settings:1237146492595081278>",
    description: "Puedes personalizar tu sala con las siguientes opciones",
    fields: [
      {
        name: "AJUSTES DE SALA <:settings:1237146492595081278>",
        value: "Personaliza tu sala con las siguientes opciones",
      },
      {
        name: "▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔",
        value: "<:message:1237142504684519484> - Alerta al equipo de moderación" +
          "\n\n<:edit:1237143264004411443> - Editar el nombre de la sala" +
          "\n\n<:increaselimit:1237136087155998811> ┃ <:decreaselimit:1237136013302960168> - Ajustar limite de sala",
      },
    ],
  })
}