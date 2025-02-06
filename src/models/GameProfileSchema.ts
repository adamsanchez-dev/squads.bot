import { IGameProfile } from "interfaces/IGameProfile";
import mongoose from "mongoose";

const GameProfileSchema = new mongoose.Schema<IGameProfile>(
  {
    discordProfile: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Profile",
    },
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
    rainbowSixProfile: {
        leaderboardPosition: {
            type: Number,
            required: true,
        },
        currentSeason: {
            seasonName: {
                type: String,
                required: true,
            },
            ranked: {
                kills: {
                    type: Number,
                    required: true,
                },
                deaths: {
                    type: Number,
                    required: true,
                },
                wins: {
                    type: Number,
                    required: true,
                },
                losses: {
                    type: Number,
                    required: true,
                },
                abandons: {
                    type: Number,
                    required: true,
                },
                rankPoints: {
                    type: Number,
                    required: true,
                },
                maxRankPoints: {
                    type: Number,
                    required: true,
                },
                rank: {
                    type: String,
                    required: true,
                },
                maxRank: {
                    type: String,
                    required: true,
                },
            }
        }
    }
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model<IGameProfile>("GameProfile", GameProfileSchema);
