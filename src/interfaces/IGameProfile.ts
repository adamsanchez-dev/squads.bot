import { Document } from "mongoose";

export interface ISeasonalRecords {
  [key: string]: {
    [key: string]: {
      mode: string;
      kills: number;
      deaths: number;
      wins: number;
      losses: number;
      abandons: number;
      rankPoints?: number;
      maxRankPoints?: number;
      rank?: string;
      maxRank?: string;
    };
  };
}

export interface IGameProfileBasicInfo {
  profileId: string;
  timestamp: string;
}

export interface IGameProfile extends Document {
  userId: string;
  profileId: string;
  displayName: string;
  platform: string;
  level: number;
  seasonalRecords: ISeasonalRecords;
  updatedAt: string;
  displayNameHistory: Array<{
    displayName: string;
    changedAt: string;
  }>;
}
