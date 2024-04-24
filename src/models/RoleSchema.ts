import mongoose from "mongoose";

const RoleSchema = new mongoose.Schema(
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
    type: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

export default mongoose.model("Role", RoleSchema);
