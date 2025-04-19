import { IGameProfile } from "interfaces/IGameProfile";
import mongoose from "mongoose";

const GameProfileSchema = new mongoose.Schema<IGameProfile>(
  {
    userId: {
      type: String,
      required: true,
    },
    profileId: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    platform: {
      type: String,
      required: true,
    },
    level: {
      type: Number,
      required: true,
    },
    seasonalRecords: {
      type: Object,
      default: {},
    },
    displayNameHistory: [
      {
        displayName: {
          type: String,
          required: true,
        },
        changedAt: {
          type: Date,
        },
        _id: false,
      },
    ],
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

export default mongoose.model<IGameProfile>("GameProfile", GameProfileSchema);
