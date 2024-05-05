import { Document, Schema } from "mongoose";

export interface IVoiceChannelHistoric extends Document {
  guild: Schema.Types.ObjectId;
  channel: Schema.Types.ObjectId;
  profile: Schema.Types.ObjectId;
  type: string;
  from: Schema.Types.ObjectId;
  to: Schema.Types.ObjectId;
}
