import { client } from '@src/Bot';
import { TextBasedChannel } from 'discord.js';
import express from 'express';

export const app = express();

const handler = async ({
  channelId,
  messageId
}: {
  channelId?: string,
  messageId?: string
}) => {
  try {
    const channel = await client.channels.fetch(channelId as string) as TextBasedChannel;
    const message = await channel?.messages?.fetch(messageId as string);
    await message.delete();
    return {
      success: true,
      deleted: {
        deletion_id: `${channelId}/${messageId}`,
        message: "Message deleted successfully."
      }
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
  req,
  res,
  channelId,
  messageId
}: {
  req: express.Request,
  res: express.Response,
  channelId: string,
  messageId: string
}) => {
  handler({
    channelId,
    messageId
  }).then(response => {
    if (response.success) return res.status(200).json(response);
    return res.status(500).json(response);
  });
}