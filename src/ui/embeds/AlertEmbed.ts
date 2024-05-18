import timestamp from 'functions/timestamp'
import { IProfile } from 'interfaces/IProfile'
import { IVoiceChannel } from 'interfaces/IVoiceChannel'
import { Embed } from 'ui/embeds/Embed'

export function AlertEmbed({
  alert
}: {
  alert?: {
    id: string,
    alertCreator: IProfile;
    channel: IVoiceChannel;
    reason: string;
  }
}) {
  return Embed({
    color: "Blurple",
    title: "Nueva alerta <:message:1237142504684519484>",
    ...(alert && {
      fields: [
        {
          name: `\`Sala\``,
          value: `<#${alert?.channel.channelId}>`,
          inline: true
        },
        {
          name: `\`Alerta creada\``,
          value: timestamp({ format: "relative_time", date: new Date() }).discord_timestamp as string,
          inline: true
        },
        {
          name: `\`Id alerta\``,
          value: `\`\`\`${alert?.id}\`\`\``
        },
        {
          name: `\`Nombre solicitante\``,
          value: `\`\`\`${alert?.alertCreator.username}\`\`\``
        },
        {
          name: `\`Apodo solicitante\``,
          value: `\`\`\`${alert?.alertCreator.displayName}\`\`\``
        },
        {
          name: `\`Id solicitante\``,
          value: `\`\`\`${alert?.alertCreator.profileId}\`\`\``,
          inline: true
        },
        {
          name: `\`Id sala\``,
          value: `\`\`\`${alert?.channel.channelId}\`\`\``,
          inline: true
        },
        {
          name: `\`Motivo\``,
          value: `\`\`\`${alert?.reason}\`\`\``,
        },
      ],
    })
  })
}