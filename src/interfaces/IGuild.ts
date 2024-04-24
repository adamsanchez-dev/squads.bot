import { Document, ObjectId } from "mongoose";

export interface IGuild extends Document {
  guildId: string;
  protectedUsers?: ObjectId[];
  protectedRoles?: ObjectId[];
  entryChannel?: ObjectId;
  protectedTextChannels?: ObjectId[];
  protectedVoiceChannels?: ObjectId[];
  platformRoles?: ObjectId[];
  regionRoles?: ObjectId[];
  alertsChannel?: ObjectId;
  banNotificationsChannel?: ObjectId;
  timeoutNotificationsChannel?: ObjectId;
  memberCount?: number;
  banCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
