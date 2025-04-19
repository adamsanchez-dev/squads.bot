import { IRole } from "interfaces/IRole";
import { IGameProfileBasicInfo } from "./IGameProfile";

export interface IProfileSettings {
  platform?: IRole;
  region?: IRole;
  gameProfiles?: IGameProfileBasicInfo[];
}

interface INameHistory {
  name: string;
  timestamp: Date;
}

interface IVoiceChannelTime {
  time: bigint;
  timestamp: Date;
}

export interface IProfile extends Document {
  profileId: string;
  displayName: string;
  username: string;
  avatar?: string;
  bot: boolean;
  settings: IProfileSettings;
  displayNameHistory: INameHistory[];
  usernameHistory: INameHistory[];
  voiceChannelTime: IVoiceChannelTime;
  guilds: string[];
  joinedAt: Date;
}
