import { IGuild } from 'interfaces/IGuild'
import { IProfile } from 'interfaces/IProfile'
import { IVoiceChannel } from 'interfaces/IVoiceChannel'
import { Document } from "mongoose";

export interface IAlertHistoric extends Document {
  alertId: string;
  guild: IGuild;
  channel: IVoiceChannel;
  creator: IProfile;
  assignee: IProfile;
  reason: string;
  resolution: string;
  archivedAt: Date;
  assignedAt: Date;
  createdAt: Date;
}
