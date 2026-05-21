import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      // select: false is primarily used in Mongoose schemas to prevent specific fields from being returned in database queries by default.
      select: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
