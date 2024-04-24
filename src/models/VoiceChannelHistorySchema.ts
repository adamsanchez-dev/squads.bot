import mongoose from "mongoose";

const VoiceChannelHistorySchema = new mongoose.Schema(
  {
    guild: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guild",
      required: true,
    },
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoiceChannel",
    },
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoiceChannel",
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoiceChannel",
    },
  },
  {
    timestamps: { createdAt: "createdAt" },
  },
);

export default mongoose.model(
  "VoiceChannelHistoric",
  VoiceChannelHistorySchema,
);
