import { Interaction, VoiceBasedChannel } from "discord.js";
export default {
  name: "interactionCreate",
  run: async (interaction: Interaction) => {
    if (interaction.isButton()) {
      if (interaction.customId === "increase-limit-button") {
        const channel = interaction.channel as VoiceBasedChannel;

        const memberIds = channel?.members?.map((member) => member.user.id);
        const memberId = interaction?.member?.user?.id as string;

        if (!memberIds.includes(memberId)) {
          interaction.reply({
            content: `Permisos insuficientes`,
            ephemeral: true,
          });

          return;
        }

        if (channel.userLimit <= 9) {
          channel.setUserLimit(channel.userLimit + 1);
          interaction.reply({
            content: `El límite de usuarios es de ${channel.userLimit + 1}`,
            ephemeral: true,
          });
        } else {
          interaction.deferUpdate();
          channel.setUserLimit(channel.members.size);
        }
      } else if (interaction.customId === "decrease-limit-button") {
        const channel = interaction.channel as VoiceBasedChannel;

        const memberIds = channel?.members?.map((member) => member.user.id);
        const memberId = interaction?.member?.user?.id as string;

        if (!memberIds.includes(memberId)) {
          interaction.reply({
            content: `Permisos insuficientes`,
            ephemeral: true,
          });

          return;
        }

        if (channel.userLimit > 1) {
          channel.setUserLimit(channel.userLimit - 1);
          interaction.reply({
            content: `El límite de usuarios es de ${channel.userLimit - 1}`,
            ephemeral: true,
          });
        } else {
          interaction.deferUpdate();
          channel.setUserLimit(channel.members.size);
        }
      }
    }
  },
};
