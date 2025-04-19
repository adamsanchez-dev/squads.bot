import dayjs from "dayjs";
import {
  ButtonInteraction,
  Guild,
  GuildMember,
  ModalSubmitInteraction,
} from "discord.js";
import { IGameProfile } from "interfaces/IGameProfile";
import ProfileSchema from "models/ProfileSchema";
import { Embed } from "ui/embeds/Embed";
import { VerificationModal } from "ui/modals/VerificationModal";
import { findOrCreateGameProfile } from "./findOrCreateGameProfile";
import { sanitizeMemberRoles } from "./sanitizeProfileRoles";
import { statsApiConfigLookup } from "./statsApiConfigLookup";
import { statsApiProfileLookup } from "./statsApiProfileLookup";
import { statsApiProfileLookupById } from "./statsApiProfileLookupById";
import { translateRanks } from "./translateRanks";

export const handleVerification = async ({
  interaction,
  isModalSubmit,
}: {
  interaction: ButtonInteraction | ModalSubmitInteraction;
  isModalSubmit?: boolean;
}) => {
  if (isModalSubmit) {
    if ("fields" in interaction) {
      if (interaction.customId === "submit-verification") {
        let username = interaction.fields.fields.get("username")?.value;

        // Clear username of spaces even if they are in the middle beginning or end
        if (username) {
          username = username.replace(/\s+/g, "");
        }

        if (!username) {
          return interaction.reply({
            content: "No se ha proporcionado un nombre de usuario.",
            ephemeral: true,
          });
        }

        const profileRecord = await ProfileSchema.findOne({
          profileId: interaction?.member?.user?.id as string,
        })?.populate(["settings.platform"]);

        if (!profileRecord) {
          return interaction.reply({
            content:
              "No se ha encontrado la información de tu perfil de discord en nuestra base de datos.",
            ephemeral: true,
          });
        }

        if (!profileRecord?.settings?.platform) {
          return interaction.reply({
            content:
              "No se ha encontrado la información de tu plataforma en nuestra base de datos.",
            ephemeral: true,
          });
        }

        const platformAbbreviation =
          profileRecord?.settings?.platform?.abbreviation === "pc"
            ? "uplay"
            : profileRecord?.settings?.platform?.abbreviation || "uplay";

        const gameProfile: IGameProfile = await statsApiProfileLookup({
          displayName: username,
          platform: platformAbbreviation,
        });

        if (!gameProfile || !gameProfile?.profileId) {
          return interaction.reply({
            content:
              "No se ha encontrado tu perfil en la base de datos del juego.",
            ephemeral: true,
          });
        }

        const gameConfig = await statsApiConfigLookup();
        const currentSeasonName = gameConfig?.currentSeason;

        const currentRank =
          gameProfile?.seasonalRecords?.[currentSeasonName]?.ranked?.rank;

        // const currentRankImage = `https://static.stats.cc/siege/ranks/${currentRank}-small.webp`;
        const profilePicture = `https://ubisoft-avatars.akamaized.net/${gameProfile?.profileId}/default_146_146.png`;

        const translatedRank = translateRanks({
          lang: "es",
          rank: currentRank || "unranked",
        });

        const gameProfileRecord = await findOrCreateGameProfile({
          profile: gameProfile,
          discordProfileId: profileRecord.profileId,
        });

        if (!gameProfileRecord) {
          return interaction.reply({
            content:
              "No se ha podido guardar tu perfil de juego en nuestra base de datos.",
            ephemeral: true,
          });
        }

        if (gameProfile) {
          // Check if the `updatedAt` field is older than 6 minutes
          const isOlderThanSixMinutes =
            dayjs().diff(dayjs(gameProfile.updatedAt), "minute") > 6;

          if (isOlderThanSixMinutes) {
            // Fetch the latest game profile data
            const updatedGameProfile: IGameProfile =
              await statsApiProfileLookupById({
                profileId: gameProfileRecord?.profileId as string,
              });

            // Update the game profile record with the new data
            gameProfileRecord.set(updatedGameProfile);

            // Save the updated record
            await gameProfileRecord.save();
          }
        }

        await sanitizeMemberRoles({
          guild: interaction.guild as Guild,
          member: interaction.member as GuildMember,
        });

        interaction.reply({
          embeds: [
            Embed({
              color: "#222222",
              title: `${username} - Verificación`,
              description: `Tu perfil ha sido verificado con éxito.`,
              thumbnail: profilePicture,
              fields: [
                {
                  name: "Perfil de juego",
                  value: `[Ver perfil](https://stats.cc/siege/${gameProfile?.displayName}/${gameProfile?.profileId})`,
                },
                {
                  name: "Rango",
                  value: translatedRank,
                },
                {
                  name: "Plataforma",
                  value: profileRecord?.settings?.platform?.name,
                },
              ],
            }),
          ],
          ephemeral: true,
        });
      }
    }
  } else {
    if ("showModal" in interaction) {
      if (interaction.customId === "open-verification") {
        const modal = VerificationModal();
        interaction.showModal(modal);
      }
    }
  }
};
