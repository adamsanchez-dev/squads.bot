import { database } from "@database/database";
import { VoiceChannelNameModal } from "@ui-elements/modals/VoiceChannelName";
import { Interaction, VoiceBasedChannel } from "discord.js";
export default {
  name: "interactionCreate",
  run: async (interaction: Interaction) => {
    if (interaction.isButton()) {
      if (interaction.customId === "vc-name-change-button") {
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
        interaction.showModal(await VoiceChannelNameModal());
      }
    }
    if (interaction.isModalSubmit()) {
      if (interaction.customId === "vc-name-submit") {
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
        const channelName = interaction?.fields?.getTextInputValue("vc-name");
        const db = database("SQUADS");
        const vc = await db.collection("logs").findOne({ "channel.id": channel?.id, type: "vc" });
        if (vc?.channel?.nameHistory?.length > 0) {
          if (vc?.channel?.nameHistory[vc?.channel?.nameHistory?.length - 1]?.timestamp.getTime() > new Date().getTime() - 600000) {
            interaction.reply({
              content: `Para cambiar el nombre de la sala debes esperar <t:${Math.floor((vc?.channel?.nameHistory[vc?.channel?.nameHistory?.length - 1]?.timestamp.getTime() + 600000) / 1000)}:R>`,
              ephemeral: true,
            });

            return;
          }
        }

        const nameHistory = [
          ...(vc?.channel?.nameHistory || [{
            name: vc?.channel?.name,
            user: null,
            timestamp: vc?.timestamp,
          }]),
          {
            name: channelName,
            user: interaction?.member?.user,
            timestamp: new Date(),
          }
        ]

        await db.collection("logs").updateMany(
          { "channel.id": channel?.id },
          {
            $set: {
              ...(typeof channelName === "string" && {
                "channel.name": channelName,
                "channel.nameHistory": nameHistory,
              }),
            },
          }
        ).then(() => {
          channel.setName(channelName as string);
          interaction.reply({
            content: `Nombre cambiado a ${channelName}`,
            ephemeral: true,
          });
        }).catch(() => {
          interaction.reply({
            content: `Error al cambiar el nombre`,
            ephemeral: true,
          });
        });

        await db.collection("logs").updateMany(
          { "oldChannel.id": channel?.id },
          {
            $set: {
              ...(typeof channelName === "string" && {
                "oldChannel.name": channelName,
                "oldChannel.nameHistory": nameHistory,
              }),
            },
          }
        ).catch(() => {
          console.log("Error al cambiar el nombre de la sala antigua");
        });
      }
    }
  },
};
