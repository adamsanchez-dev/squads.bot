import { database } from "@database/database";
import { createEmergencyButtons } from "@ui-elements/buttons/Emergency";
import { createEmergencyEmbed } from "@ui-elements/embeds/Emergency";
import { createSuccessEmbed } from "@ui-elements/embeds/Success";
import { EmergencyModal } from "@ui-elements/modals/Support";
import {
  GuildMember,
  Interaction,
  TextBasedChannel,
  VoiceBasedChannel,
} from "discord.js";
export default {
  name: "interactionCreate",
  run: async (interaction: Interaction) => {
    if (interaction.isButton()) {
      if (interaction.customId === "emergency-button") {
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
        interaction?.showModal(await EmergencyModal());
      }
      if (interaction.customId === "archive-late-emergency-button") {
        interaction.deferUpdate();
        const db = database("SQUADS");
        try {
          await db.collection("logs").updateOne(
            { messageId: interaction?.message?.id },
            {
              $set: {
                archivedAt: new Date(),
              },
            }
          );
          interaction?.message?.delete();
        } catch (error) {
          console.log(error);
        }
      }
      if (interaction.customId === "delete-emergency-button") {
        interaction.deferUpdate();
        const db = database("SQUADS");
        try {
          await db
            .collection("logs")
            .deleteOne({ messageId: interaction?.message?.id });
          interaction.message?.delete();
        } catch (error) {
          console.log(error);
        }
      }
    }
    if (interaction.isModalSubmit()) {
      if (interaction.customId === "emergency-submit") {
        const db = database("SQUADS");
        const guildSettings = await db
          .collection("guildSettings")
          .findOne({ "guild.id": interaction?.guild?.id });
        const emergencyChannel = interaction?.guild?.channels?.cache.get(
          guildSettings?.guild?.emergencyChannel as string
        ) as TextBasedChannel;
        const reason =
          interaction?.fields?.getTextInputValue("emergency-reason");

        const protectedRoles = guildSettings?.guild?.protectedRoles as string[];
        const tagsMessage = protectedRoles.map((role) => `<@&${role}>`);
        const emergencyMessage = await emergencyChannel.send({
          content: `${tagsMessage}`,
          embeds: [
            await createEmergencyEmbed({
              member: interaction.member as GuildMember,
              channel: interaction.channel as VoiceBasedChannel,
              reason: reason as string,
            }),
          ],
          components: [
            await createEmergencyButtons({
              emergencyId: "emergencyId",
            }),
          ],
        });
        const updatedComponents = await createEmergencyButtons({
          emergencyId: emergencyMessage.id,
        });

        await emergencyMessage.edit({
          components: [updatedComponents],
        });

        await db.collection("logs").insertOne({
          guild: {
            id: interaction.guildId as string,
            name: interaction.guild?.name as string,
          },
          user: {
            ...interaction.user,
            message: reason as string,
          },
          manager: null,
          messageId: emergencyMessage.id,
          type: "emergency",
          archivedAt: null,
          attended: false,
          timestamp: new Date(),
        });

        interaction.reply({
          embeds: [
            await createSuccessEmbed({
              title: "Solicitud enviada",
              description: "Pronto nos pondremos en contacto contigo.",
            }),
          ],
          ephemeral: true,
        });
      }
    }
  },
};
