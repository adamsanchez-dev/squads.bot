import { GuildMember, VoiceChannel } from 'discord.js'
import timestamp from 'functions/timestamp'
import { Embed } from 'ui/embeds/Embed'

export function AlertEmbed({
  alert
}: {
  alert: {
    alertCreator: GuildMember;
    channel: VoiceChannel;
    reason: string;
  }
}) {
  return Embed({
    color: "Blurple",
    title: "Nueva alerta <:message:1237142504684519484>",
    fields: [
      {
        name: `\`Sala\``,
        value: `${alert.channel}`,
        inline: true
      },
      {
        name: `\`Alerta creada\``,
        value: timestamp({ format: "relative_time", date: new Date() }).discord_timestamp as string,
        inline: true
      },
      {
        name: `\`Nombre solicitante\``,
        value: `\`\`\`${alert.alertCreator.user.username}\`\`\``,
      },
      {
        name: `\`Id solicitante\``,
        value: `\`\`\`${alert.alertCreator.user.id}\`\`\``,
        inline: true
      },
      {
        name: `\`Id Sala\``,
        value: `\`\`\`${alert.channel.id}\`\`\``,
        inline: true
      },
      {
        name: `\`Motivo\``,
        value: `\`\`\`${alert.reason}\`\`\``,
      },
    ],
  })
}