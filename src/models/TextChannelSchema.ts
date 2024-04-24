import mongoose from "mongoose";

const TextChannelSchema = new mongoose.Schema(
  {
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

export default mongoose.model("TextChannel", TextChannelSchema);
