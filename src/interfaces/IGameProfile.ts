import { Document, Schema } from "mongoose";


interface IRainbowSixProfile {
  leaderbordPosition: number;
  currentSeason: {
    seasonName: string;
    ranked: {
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
  }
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
