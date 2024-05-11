import { IGuild } from 'interfaces/IGuild'
import { IProfile } from 'interfaces/IProfile'
import { IVoiceChannel } from 'interfaces/IVoiceChannel'
import { Document } from "mongoose";

export interface IVoiceChannelHistoric extends Document {
  guild: IGuild;
  channel: IVoiceChannel;
  profile: IProfile;
  type: string;
  from: IVoiceChannel;
  to: IVoiceChannel;
}
