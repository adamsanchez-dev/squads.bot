import { Document } from 'mongoose'

export type ProfileSettings = {
  platform: string;
  region: string;
};

export interface IProfile extends Document {
  profileId: string;
  displayName: string;
  username: string;
  avatar: string;
  bot: boolean;
  settings: ProfileSettings;
  createdAt?: Date;
  updatedAt?: Date;
  nameHistory?: {
    name: string;
    timestamp: Date;
  }[],
  voiceChannelTime: {
    time: number;
    timestamp: Date;
  };
}
