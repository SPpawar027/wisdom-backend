import mongoose from "mongoose";

const chatSchema = mongoose.Schema(
  {
    name: {
      type: String,
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    description: {
      type: String,
    },
    category: {
      type: String,
    },
    isPublic: {
      type: Boolean,
    },
    member: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  },
);
export default mongoose.model("Chat", chatSchema);
