import { SlashCommandBuilder } from "@discordjs/builders";
import { CommandInteraction, Events, PermissionsBitField } from "discord.js";
import { findOrCreateProfile } from "functions/findOrCreateProfile";
import { updateProfileSettings } from "functions/updateProfileSettings";
import RoleSchema from 'models/RoleSchema'

async function handleError(
  interaction: CommandInteraction,
  errorMessage: string,
) {
  try {
    await interaction.reply({
      ephemeral: true,
      content: errorMessage,
    });
  } catch (err) {
    console.error(`Error occurred while replying: ${err}`);
  }
}

async function GetPlatformRoleRecord() {
 const platformRoleRecord = await RoleSchema.find({
    type: "platform"
  })

  const roles: { name: string; value: string; }[] = []

  platformRoleRecord.map(role => {
    roles.push({
      name: role.name,
      value: role.abbreviation,
    })
  })

  return roles
}

async function GetRegionRoleRecord() {
  const regionRoleRecord = await RoleSchema.find({
    type: "region"
  })

  const roles: { name: string; value: string; }[] = []

  regionRoleRecord.map(role => {
    roles.push({
      name: role.name,
      value: role.abbreviation,
    })
  })

  return roles
}

export default {
  name: Events.InteractionCreate,
  data: (async () => {
    const platformRoles = await GetPlatformRoleRecord();
    const regionRoles = await GetRegionRoleRecord();
    return new SlashCommandBuilder()
    .setName("editar-miembro")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDescription("Editar ajustes de un miembro")
    .addUserOption((option) => {
      return option
      .setName("miembro")
      .setDescription("Miembro a editar")
      .setRequired(true);
    })
    .addStringOption((option) => {
      return option
      .setName("avanzado")
      .setDescription("Ajustes avanzados")
      .addChoices({ name: "Sincronizar", value: "sync" });
    })
    .addStringOption((option) => {
      return option
      .setName("plataforma")
      .setDescription("Plataforma del miembro")
      .addChoices(...platformRoles);
    })
    .addStringOption((option) => {
      return option
      .setName("región")
      .setDescription("Región del miembro")
      .addChoices(...regionRoles);
    })
  })(),
  async run(interaction: CommandInteraction) {
    const guildUser = interaction.options.get("miembro")?.user;
    if (!guildUser) {
      return handleError(interaction, "Miembro no encontrado.");
    }

    const guildMember = interaction?.guild?.members.cache.get(
      guildUser.id as string,
    );

    const memberAdvancedSettings = interaction.options.get("avanzado")?.value;
    if (!memberAdvancedSettings && guildMember) {

      const hasPlatform = !!interaction.options.get("plataforma")?.value
      const hasRegion = !!interaction.options.get("región")?.value

      const platformRoleRecord = await RoleSchema.findOne({
        ...(hasPlatform && { type: "platform"}),
        abbreviation: interaction.options.get("plataforma")?.value as string,
      })

      const regionRoleRecord = await RoleSchema.findOne({
        ...(hasRegion && { type: "region"}),
        abbreviation: interaction.options.get("región")?.value as string,
      })

      const memberSettings = {
        platform: platformRoleRecord?._id,
        region: regionRoleRecord?._id
      };

      try {
        await updateProfileSettings({
          profileId: guildMember.id,
          settings: memberSettings,
        });

        await interaction.reply({
          ephemeral: true,
          content: "Ajustes de miembro actualizados correctamente.",
        });
      } catch (err) {
        handleError(
          interaction,
          "Miembro no encontrado, porfavor sincroniza el miembro desde ajustes avanzados y prueba de nuevo.",
        );
      }
    } else if (guildMember) {
      try {
        await findOrCreateProfile(guildMember);
        await interaction.reply({
          ephemeral: true,
          content: "Miembro sincronizado correctamente.",
        });
      } catch (err) {
        handleError(interaction, "No se pudo guardar el perfil.");
      }
    } else {
      handleError(interaction, "Miembro no encontrado.");
    }
  },
};
