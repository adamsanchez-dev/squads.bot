import connectDB from 'db'
import { CommandHandler, EventHandler } from 'handlers/DiscordHandler'
import { Client, GatewayIntentBits } from 'discord.js'
import "dotenv/config"
import { EventEmitter } from 'node:events'

const initDiscordClient = (): Client => {
  EventEmitter.defaultMaxListeners = 0

  const requiredIntents = [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration
  ]

  const client = new Client({ intents: requiredIntents })

  CommandHandler(client)
  EventHandler(client)

  return client
}

export const client = initDiscordClient()

connectDB();

client.login(process.env.BOT_TOKEN)
