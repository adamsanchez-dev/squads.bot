import { IProfile } from 'interfaces/IProfile'
import { Document, Schema } from 'mongoose';

interface INameHistory {
  name: string;
  profile: Schema.Types.ObjectId;
  timestamp: Date;
}

export interface IVoiceChannel extends Document {
  guild: Schema.Types.ObjectId;
  channelId: string;
  creator?: IProfile;
  nameHistory: INameHistory[];
  archivedAt: Date;
}