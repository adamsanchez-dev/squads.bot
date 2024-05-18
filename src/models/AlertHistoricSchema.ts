import { IAlertHistoric } from 'interfaces/IAlertHistoric'
import mongoose from 'mongoose'

const AlertHistoricSchema = new mongoose.Schema<IAlertHistoric>(
  {
    alertId: {
      type: String,
      required: true
    },
    guild: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Guild"
    },
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoiceChannel"
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile"
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile"
    },
    reason: {
      type: String
    },
    resolution: {
      type: String
    },
    archivedAt: {
      type: Date
    },
    assignedAt: {
      type: Date
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model<IAlertHistoric>("AlertHistoric", AlertHistoricSchema);
