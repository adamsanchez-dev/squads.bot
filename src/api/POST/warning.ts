import { database } from '@database/database';
import { client } from '@src/Bot';
import { createSupportButton } from '@ui-elements/buttons/Support';
import { createWarningEmbed } from '@ui-elements/embeds/Warning';
import express from 'express';
export const app = express();

const handler = async ({
  users,
  manager,
  rule,
  note,
  message,
  time,
  timestamp
}: {
  users: {
    id: string,
    username: string,
    globalName: string,
    avatar: string,
  }[],
  manager: {
    id: string,
    username: string,
    globalName: string,
    avatar: string,
  },
  rule: {
    id: number,
    description: string
  },
  note?: string,
  message?: string,
  time?: {
    weeks: number,
    days: number,
    hours: number
  },
  timestamp?: any
}) => {
  try {
    const db = database("SQUADS");
    const guildSettings = await db.collection("guildSettings").findOne({ "guild.id": "758049294023524423" }); // TODO: MAKE THIS DYNAMIC
    const guild = await client.guilds.fetch(guildSettings?.guild?.id as string);
    const successList: any[] = [];
    users.map(async user => {
      await guild?.members.cache.get(user.id)?.send({
        embeds: [
          await createWarningEmbed({
            guild,
            manager,
            rule,
            message,
            time,
            timestamp
          })
        ],
        components: [
          await createSupportButton()
        ]
      });
      const { weeks, days, hours } = time as any;
      const applyTimeout = await guild?.members.cache.get(user.id)?.timeout(
        weeks * 604800000 + days * 86400000 + hours * 3600000,
        `Aislado por: ${manager.username}丨Razón: ${rule.description}丨${note ? `Nota: ${note}丨` : ""}${message ? `Mensaje: ${message}丨` : ""}`
      );
    });
    return {
      success: true,
      ban: successList
    }
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: error
    }
  }
}

export default ({
  res,
  users,
  manager,
  rule,
  note,
  message,
  time,
  timestamp
}: {
  req: any,
  res: any,
  users: {
    id: string,
    username: string,
    globalName: string,
    avatar: string,
  }[],
  manager: {
    id: string,
    username: string,
    globalName: string,
    avatar: string,
  },
  rule: {
    id: number,
    description: string
  },
  note?: string,
  message?: string,
  time?: {
    weeks: number,
    days: number,
    hours: number
  },
  timestamp?: Date
}) => {
  handler({
    users,
    manager,
    rule,
    note,
    message,
    time,
    timestamp
  }).then(response => {
    if (response.success) return res.status(200).json(response);
    return res.status(500).json(response);
  });
}