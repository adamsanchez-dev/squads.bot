import { Document, Schema } from 'mongoose';

interface INameHistory {
  name: string;
  profile: Schema.Types.ObjectId;
  timestamp: Date;
}

export interface IVoiceChannel extends Document {
  _id: Schema.Types.ObjectId;
  guild: Schema.Types.ObjectId;
  channelId: string;
  nameHistory: INameHistory[];
  archivedAt: Date;
}