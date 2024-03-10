import { User } from "discord.js";

export interface IProfileSettings {
  platform?: 'uplay' | 'psn' | 'xbl';
  region?: 'eu' | 'latam' | 'na';
  gameId?: string;
}

export interface IProfile {
  user: User;
  settings?: IProfileSettings;
  lastUpdateAt: Date;
  lastSuccessfulUpdateAt?: Date;
}