import { IGuild } from "interfaces/IGuild";
import mongoose from "mongoose";

const GuildSchema = new mongoose.Schema<IGuild>(
  {
    guildId: {
      type: String,
      required: true,
    },
    protectedUsers: [
      {
        type: String,
      },
    ],
    protectedRoles: [
      {
        type: String,
      },
    ],
    entryChannel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoiceChannel",
    },
    protectedTextChannels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TextChannel",
      },
    ],
    protectedVoiceChannels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "VoiceChannel",
      },
    ],
    platformRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    regionRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    voiceActivityRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    gameRankRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    alertRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    alertsChannel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TextChannel",
    },
    banNotificationsChannel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TextChannel",
    },
    timeoutNotificationsChannel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TextChannel",
    },
    memberCount: { type: Number, default: 0 },
    banCount: { type: Number, default: 0 },
    voiceActivityBoost: { type: Number, default: 1 },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

export default mongoose.model<IGuild>("Guild", GuildSchema);
