import { EmbedBuilder } from "discord.js";

export const createWarningEmbed = async ({
  guild,
  manager,
  rule,
  message,
  time,
  timestamp
}: {
  guild?: any,
  manager: any,
  rule: any,
  message?: string,
  time?: {
    weeks: number,
    days: number,
    hours: number
  },
  timestamp?: string
}) => {
  const embed = new EmbedBuilder()
    .setColor("Red")
    .setTitle("Has recibido una advertencia")
    .setDescription(`Has una advertencia en el servidor **${guild?.name}** de parte de **${manager.username}**.`)
    .addFields(
      [
        {
          name: "**Razón:**",
          value: `${rule.description}`
        },
        {
          name: "**Fecha:**",
          value: `<t:${timestamp}:R>`
        }
      ]
    )

  time && embed.addFields(
    {
      name: "**Sanción:**",
      value: `Aislamiento de ${time.weeks > 0 ? `${time.weeks} semana(s),` : ""} ${time.days > 0 ? `${time.days} día(s),` : ""} ${time.hours > 0 ? `${time.hours} hora(s).` : ""}`
    }
  )

  message && embed.addFields(
    {
      name: `**Mensaje de ${manager.username}:**`,
      value: `${message}`
    }
  )

  return embed;
};


