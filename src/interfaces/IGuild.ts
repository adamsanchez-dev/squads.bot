import { Document, Schema } from "mongoose";

export interface IGuild extends Document {
  guildId: string;
  protectedUsers: string[];
  protectedRoles: string[];
  entryChannel: Schema.Types.ObjectId;
  protectedTextChannels: Schema.Types.ObjectId[];
  protectedVoiceChannels: Schema.Types.ObjectId[];
  platformRoles: Schema.Types.ObjectId[];
  regionRoles: Schema.Types.ObjectId[];
  alertsChannel: Schema.Types.ObjectId;
  banNotificationsChannel: Schema.Types.ObjectId;
  timeoutNotificationsChannel: Schema.Types.ObjectId;
  memberCount: number;
  banCount: number;
}
