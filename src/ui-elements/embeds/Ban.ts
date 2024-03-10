import { EmbedBuilder } from "discord.js";

export const createBanEmbed = async ({
  guild,
  manager,
  rule,
  message,
  timestamp
}: {
  guild?: any,
  manager: any,
  rule: any,
  message?: string,
  timestamp?: string
}) => {
  const embed = new EmbedBuilder()
    .setColor("Red")
    .setTitle("Has sido baneado")
    .setDescription(`Has sido baneado del servidor **${guild?.name}** por **${manager.username}**.`)
    .addFields(
      [
        {
          name: "**Razón:**",
          value: `${rule.description}`
        },
        {
          name: "**Fecha**",
          value: `<t:${timestamp}:R>`
        }
      ]
    )
  message && embed.addFields(
    {
      name: `**Mensaje de ${manager.username}:**`,
      value: `${message}`
    }
  )

  return embed;
};


