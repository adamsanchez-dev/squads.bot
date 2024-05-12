import { IRole } from "interfaces/IRole";
import mongoose from "mongoose";

const RoleSchema = new mongoose.Schema<IRole>(
  {
    guild: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Guild",
    },
    roleId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    abbreviation: {
      type: String,
      required: true,
    },
    levelHours: {
      type: Number
    },
    type: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model<IRole>("Role", RoleSchema);
