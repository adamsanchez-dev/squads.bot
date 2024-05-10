import { ButtonInteraction, VoiceChannel } from 'discord.js'
import { ErrorEmbed } from 'ui/embeds/ErrorEmbed'
import { InfoEmbed } from 'ui/embeds/InfoEmbed'
export const channelLimitEdit = async ({
  interaction
}: {
  interaction: ButtonInteraction;
}) => {
  const channel = await interaction.channel?.fetch() as VoiceChannel
  const currentChannelLimit = channel.userLimit

  function increaseChannelLimit() {
      if (currentChannelLimit < 10) {
        channel.setUserLimit(currentChannelLimit + 1)
        interaction.reply({
          embeds: [
            InfoEmbed({
              fields: [
                {
                  name: `Límite de sala acutalizado`,
                  value: `Límite actual: ${currentChannelLimit + 1}`,
                }
              ]
            })
          ],
          ephemeral: true
        });
      } else {
        interaction.reply({
          embeds: [
            ErrorEmbed({
              fields: [
                {
                  name: `Error`,
                  value: `Límite máximo alcanzado`,
                }
              ]
            })
          ],
          ephemeral: true
        });
      }
  }
  function decreaseChannelLimit() {
    if (currentChannelLimit > 1  ) {
      channel.setUserLimit(currentChannelLimit - 1)
      interaction.reply({
        embeds: [
          InfoEmbed({
            fields: [
              {
                name: `Límite de sala acutalizado`,
                value: `Límite actual: ${currentChannelLimit - 1}`,
              }
            ]
          })
        ],
        ephemeral: true
      });
    } else {
      interaction.reply({
        embeds: [
          ErrorEmbed({
            fields: [
              {
                name: `Error`,
                value: `Límite mínimo alcanzado`,
              }
            ]
          })
        ],
        ephemeral: true
      });
    }
  }


  if (interaction.customId === "increase-limit") {
    increaseChannelLimit()
  }  else if ( interaction.customId === "decrease-limit") {
    decreaseChannelLimit()
  }
}