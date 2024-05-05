import { Schema } from 'mongoose'

export interface IProfileSettings {
  platform?: Schema.Types.ObjectId;
  region?: Schema.Types.ObjectId;
}

interface INameHistory {
  name: string;
  timestamp: Date;
}

interface IVoiceChannelTime {
  time: number;
  timestamp: Date;
}

export interface IProfile extends Document {
  profileId: string;
  displayName: string;
  username: string;
  avatar?: string;
  bot: boolean;
  settings: IProfileSettings;
  nameHistory: INameHistory[];
  voiceChannelTime: IVoiceChannelTime;
}