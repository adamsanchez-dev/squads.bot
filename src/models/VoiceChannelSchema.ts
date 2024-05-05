import { IVoiceChannel } from 'interfaces/IVoiceChannel'
import mongoose, { Schema } from 'mongoose'

const VoiceChannelSchema = new mongoose.Schema<IVoiceChannel>(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    guild: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guild",
      required: true,
    },
    channelId: {
      type: String,
      required: true,
    },
    nameHistory: [
      {
        name: {
          type: String,
          required: true,
        },
        _id: false,
        profile: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Profile",
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    archivedAt: {
      type: Date,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model<IVoiceChannel>("VoiceChannel", VoiceChannelSchema);
