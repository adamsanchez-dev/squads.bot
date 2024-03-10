import { Colors, EmbedBuilder, GuildMember } from "discord.js";

export const createSettingsEmbed = async ({
    creation
}: {
    creation: {
        member: GuildMember;
        timestamp: number;
    }
}) => {
    return new EmbedBuilder()
        .setColor(Colors.Blurple)
        .setTitle('AJUSTES DE SALA ⚙️')
        .setDescription('Ajusta los parámetros de tu sala para que se adapte a tus necesidades.')
        .addFields(
            {
                name: '```👤 Creador```',
                value: `${creation.member.user.username}`,
                inline: true
            },
            {
                name: '```📅 Creación```',
                value: `<t:${Math.floor(creation.timestamp)}:R>`,
                inline: true
            },
            {
                name: "¿Necesitas ayuda?",
                value: "Contáctanos desde el botón 🆘",
            }
        )
};