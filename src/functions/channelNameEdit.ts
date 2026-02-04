import {
  ButtonInteraction,
  ModalSubmitInteraction,
  VoiceChannel,
} from "discord.js";
import timestamp from "functions/timestamp";
import ProfileSchema from "models/ProfileSchema";
import VoiceChannelSchema from "models/VoiceChannelSchema";
import { ChangeChannelNameModal } from "ui/modals/ChangeChannelNameModal";

export const channelNameEdit = async ({
  interaction,
  isModalSubmit,
}: {
  interaction: ButtonInteraction | ModalSubmitInteraction;
  isModalSubmit?: boolean;
}) => {
  if (isModalSubmit) {
    const channel = (await interaction.channel?.fetch()) as VoiceChannel;
    const voiceChannelRecord = await VoiceChannelSchema.findOne({
      channelId: interaction.channelId as string,
    });

    if ("fields" in interaction && interaction.isModalSubmit()) {
      const newName = interaction.fields.getTextInputValue("name");

      const nameHistory = voiceChannelRecord?.nameHistory;
      const lastNameHistory = nameHistory?.[nameHistory.length - 1];

      if (lastNameHistory?.timestamp) {
        const { discord_timestamp, difference_in_minutes } = timestamp({
          date: lastNameHistory.timestamp,
          format: "relative_time",
        });
        if (
          difference_in_minutes < 10 &&
          nameHistory &&
          nameHistory?.length > 1
        ) {
          interaction.reply({
            content: `El nombre de sala se puede cambiar una vez cada 10 min. Ultimo cambio de nombre: ${discord_timestamp}`,
            ephemeral: true,
          });
          return;
        }
      }

      const profileRecord = await ProfileSchema.findOne({
        profileId: interaction.user.id,
      });
      const newNameHistory = {
        name: newName as string,
        profile: profileRecord?.id,
        timestamp: new Date(),
      };
      voiceChannelRecord?.nameHistory.push(newNameHistory);
      await voiceChannelRecord?.save();

      interaction.reply({
        content: `El nombre de sala ha sido cambiado a ***${newName}*** de ***${channel?.name}***`,
        ephemeral: true,
      });

      channel?.setName(newName as string);
    }
  } else {
    if ("showModal" in interaction) {
      const modal = ChangeChannelNameModal();
      interaction.showModal(modal);
    }
  }
};
