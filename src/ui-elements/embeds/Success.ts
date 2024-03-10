import { Colors, EmbedBuilder } from "discord.js";

export const createSuccessEmbed = async (success: {
    title: string;
    description: string;
}) => {
    return new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle(success.title)
        .setDescription(success.description)
};


