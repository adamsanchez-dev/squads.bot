import { ITextChannel } from "interfaces/ITextChannel";
import { Document } from "mongoose";
import { IRole } from "./IRole";

export interface IGuild extends Document {
  guildId: string;
  protectedUsers: string[];
  protectedRoles: string[];
  entryChannel: ITextChannel;
  protectedTextChannels: ITextChannel[];
  protectedVoiceChannels: ITextChannel[];
  platformRoles: IRole[];
  regionRoles: IRole[];
  voiceActivityRoles: IRole[];
  gameRankRoles: IRole[];
  alertRoles: IRole[];
  alertsChannel: ITextChannel;
  banNotificationsChannel: ITextChannel;
  timeoutNotificationsChannel: ITextChannel;
  memberCount: number;
  banCount: number;
  voiceActivityBoost: number;
}
