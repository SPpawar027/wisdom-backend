import { get } from "mongoose";
import user from "../model/user.js";
import {
  getCurrentUser,
  getOtherUserService,
} from "../services/auth.service.js";
import {
  followUser,
  getFollowCountService,
  getUserFollowers,
  getUserFollowing,
  getUserListService,
  unfollowUser,
} from "../services/follow.service.js";

export const follow = async (req, res) => {
  try {
    const UserId = req.user.id;
    const targetUserId = req.params.id;
    const followResult = await followUser(UserId, targetUserId);
    console.log("🚀 ~ follow ~ followResult:", followResult);
    return res.status(200).json({ message: "Followed successfully" });
  } catch (error) {
    console.log("🚀 ~ follow.controller.js:14 ~ follow ~ error:", error);

    return res.status(400).json({ message: error.message });
  }
};
export const unfollow = async (req, res) => {
  const userId = req.user.id;
  console.log("🚀 ~ follow.controller.js:26 ~ unfollow ~ userId:", userId);
  const targetUserId = req.params.id;
  console.log(
    "🚀 ~ follow.controller.js:27 ~ unfollow ~ targetUserId:",
    targetUserId,
  );
  try {
    const unfollowResult = await unfollowUser(userId, targetUserId);
    return res.status(200).json({ message: "Unfollowed successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getFollowersList = async (req, res) => {
  try {
    const userId = req.params.id;
    const page = parseInt(req.query.page) || 1;
    const followers = await getUserFollowers(userId, page);
    return res.status(200).json({ users:followers });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getFollowingList = async (req, res) => {
  try {
    const userId = req.params.id;
    const page = parseInt(req.query.page) || 1;
    const following = await getUserFollowing(userId, page);
    console.log("🚀 ~ getFollowingList ~ following:", following);
    return res.status(200).json({ users: following });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getFollowStats = async (req, res) => {
  const userId = req.params.id;
  try {
    const countResult = await getFollowCountService(userId);
    return res.status(200).json(countResult);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
export const getOtherProfile = async (req, res) => {
  const currentUserId = req.params.id;
  const userId = req.user.id;
  try {
    const user = await getOtherUserService(currentUserId, userId);
    return res.status(200).json(user);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getUsersList = async (req, res) => {
  const userId = req.user.id;
  try {
    const users = await getUserListService(userId);
    return res.status(200).json({ users });
  } catch (error) {
    console.log("🚀 ~ auth.controller.js:72 ~ getUsersList ~ error:", error);
    return res.status(500).json({ message: "internal server error" });
  }
};
