import { Document, Schema } from "mongoose";

export interface IRole extends Document {
  guild: Schema.Types.ObjectId;
  roleId: string;
  name: string;
  abbreviation: string;
  type: string;
}
