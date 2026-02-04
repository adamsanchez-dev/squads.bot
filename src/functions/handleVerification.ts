import dayjs from "dayjs";
import {
  ButtonInteraction,
  Guild,
  GuildMember,
  ModalSubmitInteraction,
} from "discord.js";
import { IGameProfile } from "interfaces/IGameProfile";
import GameProfileSchema from "models/GameProfileSchema";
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
    if ("fields" in interaction && interaction.isModalSubmit()) {
      if (interaction.customId === "submit-verification") {
        let username = interaction.fields.getTextInputValue("username");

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

        let gameProfile: IGameProfile;
        try {
          gameProfile = await statsApiProfileLookup({
            displayName: username,
            platform: platformAbbreviation,
          });
          
          // Debug: Ver qué devuelve la API
          console.log("Perfil encontrado:", {
            displayName: gameProfile?.displayName,
            profileId: gameProfile?.profileId,
            userId: gameProfile?.userId,
            usernameIngresado: username
          });
        } catch (error) {
          console.error("Error al buscar perfil:", error);
          return interaction.reply({
            content:
              "Error al buscar tu perfil en la base de datos del juego. Por favor, verifica que el nombre de usuario sea correcto.",
            ephemeral: true,
          });
        }

        if (!gameProfile || !gameProfile?.profileId) {
          return interaction.reply({
            content:
              "No se ha encontrado tu perfil en la base de datos del juego. Verifica que el nombre de usuario y la plataforma sean correctos.",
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

        // Asegurar que el displayName esté actualizado
        if (gameProfileRecord.displayName !== gameProfile.displayName) {
          gameProfileRecord.displayName = gameProfile.displayName;
          await gameProfileRecord.save();
          console.log(`📝 DisplayName actualizado en gameProfileRecord: ${gameProfile.displayName}`);
        }

        if (gameProfileRecord) {
          // Check if the `updatedAt` field is older than 6 minutes
          const isOlderThanSixMinutes =
            dayjs().diff(dayjs(gameProfileRecord.updatedAt), "minute") > 6;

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
        
        // Refrescar el registro para asegurar que tenemos los datos más recientes
        const refreshedGameProfileRecord = await GameProfileSchema.findOne({
          profileId: gameProfileRecord.profileId,
        });
        
        // Usar el registro refrescado si está disponible
        const finalGameProfileRecord = refreshedGameProfileRecord || gameProfileRecord;

        // Actualizar roles después de guardar el perfil de juego
        // Esperar un momento para asegurar que la base de datos esté actualizada
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await sanitizeMemberRoles({
          guild: interaction.guild as Guild,
          member: interaction.member as GuildMember,
        }).catch((error) => {
          console.error("Error al actualizar roles después de verificación:", error);
        });

        // Usar el displayName de la API en lugar del username ingresado para consistencia
        // Priorizar: gameProfile.displayName (de la API) > finalGameProfileRecord.displayName > username
        const verifiedDisplayName = gameProfile?.displayName || finalGameProfileRecord?.displayName || username;
        
        // Actualizar el nickname del usuario con el displayName del juego
        const member = interaction.member as GuildMember;
        const currentNickname = member.nickname || member.user.username;
        
        console.log(`🔍 Verificando nickname para ${member.user.tag}:`, {
          currentNickname: currentNickname,
          verifiedDisplayName: verifiedDisplayName,
          gameProfileDisplayName: gameProfile?.displayName,
          gameProfileRecordDisplayName: gameProfileRecord?.displayName
        });
        
        if (verifiedDisplayName && member && currentNickname !== verifiedDisplayName) {
          try {
            await member.setNickname(verifiedDisplayName);
            console.log(`✅ Nickname actualizado para ${member.user.tag}: ${currentNickname} → ${verifiedDisplayName}`);
          } catch (error) {
            console.error(`❌ Error al actualizar el nickname para ${member.user.tag}:`, error);
            // El error podría ser por permisos del bot o porque el usuario tiene un rol más alto
          }
        } else if (!verifiedDisplayName) {
          console.warn(`⚠️ No se pudo actualizar el nickname: verifiedDisplayName es ${verifiedDisplayName}`);
        } else if (currentNickname === verifiedDisplayName) {
          console.log(`ℹ️ El nickname ya está actualizado para ${member.user.tag}: ${verifiedDisplayName}`);
        }
        
        interaction.reply({
          embeds: [
            Embed({
              color: "#222222",
              title: `${verifiedDisplayName} - Verificación`,
              description: `Tu perfil ha sido verificado con éxito.`,
              thumbnail: profilePicture,
              fields: [
                {
                  name: "Perfil de juego",
                  value: `[Ver perfil](https://stats.cc/siege/${encodeURIComponent(verifiedDisplayName)}/${gameProfile?.profileId})`,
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
