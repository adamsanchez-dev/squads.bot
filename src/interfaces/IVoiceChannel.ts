import { Document, ObjectId } from "mongoose";

export interface IVoiceChannel extends Document {
  guild: ObjectId;
  channelId: string;
  archivedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  nameHistory?: {
    name: string;
    profile: ObjectId;
    timestamp: Date;
  }[],
}
