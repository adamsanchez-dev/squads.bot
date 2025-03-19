import { Document, Schema } from "mongoose";


export interface IRainbowSixProfile {
  userId: string;
  profileId: string;
  displayName: string;
  platform: string;
  level: number;
  seasonalRecords: {
    [seasonName: string]: {
      ranked?: GameModeStats;
      casual?: GameModeStats;
      warmup?: GameModeStats;
      event?: GameModeStats;
      standard?: GameModeStats;
    };
  };
  updatedAt: string;
  fetchedAt: string;
  views: number;
  lastPlayed: string;
  displayNameHistory: string[];
}

interface GameModeStats {
  kills: number;
  deaths: number;
  wins: number;
  losses: number;
  abandons: number;
  rankPoints: number;
  maxRankPoints: number;
  rank: string;
  maxRank: string;
}

export interface IGameProfile extends Document {
  discordProfile: Schema.Types.ObjectId;
  userId: string;
  profileId: string;
  displayName: string;
  platform: string;
  level: number;
  rainbowSixProfile: IRainbowSixProfile;
}
