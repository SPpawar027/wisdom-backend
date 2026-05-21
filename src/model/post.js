import mongoose from "mongoose";
import { required } from "zod/mini";

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // it is an array of objects
    image:[
      {
        public_id: String,
        url: String,
      }
    ], 
    caption: { type: String },
    likesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);
postSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("Post", postSchema);
