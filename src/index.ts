import connectDB from 'db'
import { CommandHandler, EventHandler } from 'handlers/handlers'
import { Client, GatewayIntentBits } from 'discord.js'
import "dotenv/config"
import { EventEmitter } from 'node:events'

// Validar variables de entorno requeridas
const requiredEnvVars = [
  'BOT_TOKEN',
  'DB_URI',
  'DB_NAME',
  'STATS_API_URL',
  'STATS_API_KEY'
]

const missingVars = requiredEnvVars.filter(varName => !process.env[varName])

if (missingVars.length > 0) {
  console.error('❌ Error: Faltan las siguientes variables de entorno:')
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`)
  })
  console.error('\n💡 Crea un archivo .env en la raíz del proyecto con estas variables.')
  process.exit(1)
}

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
