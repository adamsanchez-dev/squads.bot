import mongoose from 'mongoose'
const ProfileSchema = new mongoose.Schema(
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
        type: String,
      },
      region: {
        type: String,
      },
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
    voiceChannelTime: {
      time: {
        type: Number,
        default: 0
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
    }
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model("Profile", ProfileSchema);
