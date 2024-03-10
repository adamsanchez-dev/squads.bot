import { database } from '@database/database';
import { client } from '@src/Bot';
import { createSupportButton } from '@ui-elements/buttons/Support';
import { createBanEmbed } from '@ui-elements/embeds/Ban';
import express from 'express';

export const app = express();

const handler = async ({
  users,
  manager,
  rule,
  note,
  message,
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
          await createBanEmbed({
            guild,
            manager,
            rule,
            message,
            timestamp
          })
        ],
        components: [
          await createSupportButton()
        ]
      });
      const applyBan = await guild?.bans.create(user.id, {
        reason: `Baneado por: ${manager.username}丨Razón: ${rule.description}丨${note ? `Nota: ${note}丨` : ""}${message ? `Mensaje: ${message}丨` : ""}`
      });

      if (applyBan) {
        successList.push({ user });
      }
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
  timestamp?: Date
}) => {
  handler({
    users,
    manager,
    rule,
    note,
    message,
    timestamp
  }).then(response => {
    if (response.success) return res.status(200).json(response);
    return res.status(500).json(response);
  });
}