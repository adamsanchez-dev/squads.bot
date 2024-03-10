import { Colors, EmbedBuilder, GuildMember, VoiceBasedChannel } from "discord.js";

export async function createEmergencyEmbed({
    member,
    channel,
    reason
}: {
    member: GuildMember;
    channel: VoiceBasedChannel;
    reason: string;
}) {
    return new EmbedBuilder()
        .setColor(Colors.Red)
        .setTitle('EMERGENCIA 🆘')
        .addFields(
            {
                name: '```👤 Nombre solicitante```',
                value: `\`\`\`${member.displayName}\`\`\``,
                inline: true
            },
            {
                name: '```👤 ID solicitante```',
                value: `\`\`\`${member.user.id}\`\`\``,
                inline: true
            },
            {
                name: '```🔊 Sala```',
                value: `${channel}`,
            },
            {
                name: '```🔊 ID Sala```',
                value: `\`\`\`${channel.id}\`\`\``,
            },
            {
                name: '```📅 Creación de la sala```',
                value: `<t:${Math.floor(channel?.createdTimestamp / 1000)}:R>`,
                inline: true
            },
            {
                name: '```📅 Creación del ticket```',
                value: `<t:${Math.floor(Date.now() / 1000)}:R>`,
                inline: true
            },
            {
                name: '```📝 Motivo```',
                value: `\`\`\`${reason}\`\`\``,
            }
        )
}