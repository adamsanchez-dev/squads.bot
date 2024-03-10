import { CommandHandler } from '@handlers/CommandHandler'
import { EventHandler } from '@handlers/EventHandler'
import { Client, GatewayIntentBits } from 'discord.js'
import "dotenv/config"
import { EventEmitter } from 'node:events'

EventEmitter.defaultMaxListeners = 0

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
  ],
})

CommandHandler(client)
EventHandler(client)
client.login(process.env.BOT_R6_TOKEN)
