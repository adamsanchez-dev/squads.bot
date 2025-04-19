import { IProfile } from "interfaces/IProfile";
import mongoose from "mongoose";

const ProfileSchema = new mongoose.Schema<IProfile>(
  {
    profileId: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
    },
    bot: {
      type: Boolean,
      default: false,
    },
    settings: {
      platform: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
      region: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
      gameProfiles: [
        {
          profileId: {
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
    },
    displayNameHistory: [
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
    usernameHistory: [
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
    voiceChannelTime: {
      time: {
        type: mongoose.Schema.Types.BigInt,
        default: 0,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
    guilds: {
      type: [String],
    },
    joinedAt: {
      type: Date,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

export default mongoose.model<IProfile>("Profile", ProfileSchema);
