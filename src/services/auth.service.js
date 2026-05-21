import User from "../model/user.js";
import bcrypt from "bcryptjs";
import JsonWebToken from "jsonwebtoken";
import follow from "../model/follow.js";

export async function getCurrentUser(userId) {
  console.log("🚀 ~ getCurrentUser ~ userId:", userId);
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new Error("User not found");
  }
  const [followersCount, followingCount] = await Promise.all([
    follow.countDocuments({ following: userId }),
    follow.countDocuments({ follower: userId }),
  ]);
  return {
    user,
    stats: {
      followersCount,
      followingCount,
    },
  };
}

export const getOtherUserService = async (currentUserId, userId) => {
  const user = await User.findById(currentUserId).select("-password");
  if (!user) {
    throw new Error("User not found");
  }
  // Check if the current user is following the other user
  const isFollowing = await follow.findOne({
    follower: userId,
    following: currentUserId,
  });
  console.log(
    "🚀 ~ auth.service.js:34 ~ getOtherUserService ~ isFollowing:",
    isFollowing,
  );
  const [followersCount, followingCount] = await Promise.all([
    follow.countDocuments({ following: currentUserId }),
    follow.countDocuments({ follower: currentUserId }),
  ]);
  const userDetail = {
    ...user._doc,
    followersCount,
    followingCount,
    isFollowing: isFollowing ? true : false,
  };
  return userDetail;
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new Error("User not found");
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid credentials");
  }
  const accessToken = JsonWebToken.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "15min" },
  );
  const refreshToken = JsonWebToken.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  return { accessToken, refreshToken };
};

export const registerUser = async (username, email, password) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("User already exists");
  }
  const hashedPass = await bcrypt.hash(password, 10);
  const user = await User.create({
    username,
    email,
    password: hashedPass,
  });
  const accessToken = JsonWebToken.sign(
    { id: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "15min" },
  );
  const refreshToken = JsonWebToken.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  const updatedUser = {
    ...user.toObject(),
    accessToken,
    refreshToken,
  };
  return updatedUser;
};

export const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = JsonWebToken.verify(refreshToken, process.env.JWT_SECRET);
    const accessToken = JsonWebToken.sign(
      { id: decoded.id },
      process.env.JWT_SECRET,
      { expiresIn: "15min" },
    );
    return { accessToken, refreshToken };
  } catch (error) {
    throw new Error("Invalid refresh token");
  }
};
