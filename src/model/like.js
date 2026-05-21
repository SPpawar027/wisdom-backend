import mongoose, { mongo } from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);
// Create a unique index on the combination of user and post fields
likeSchema.index({ user: 1, post: 1 }, { unique: true });
// Create a index on the post field
// This index will help in querying likes by post
likeSchema.index({ post: 1 });

export default mongoose.model("Like", likeSchema);
