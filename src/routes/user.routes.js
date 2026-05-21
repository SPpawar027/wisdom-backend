import express from "express";
import {
  follow,
  getFollowersList,
  getFollowingList,
  getFollowStats,
  getOtherProfile,
  getUsersList,
  unfollow,
} from "../controllers/follow.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();
router.get("/user-list", authMiddleware, getUsersList);

// follow routes
router.put("/:id/follow", authMiddleware, follow);
router.put("/:id/unfollow", authMiddleware, unfollow);
router.get("/:id/followers", authMiddleware, getFollowersList);
router.get("/:id/following", authMiddleware, getFollowingList);
router.get("/:id/follow-stats", authMiddleware, getFollowStats);
router.get("/profile/:id", authMiddleware, getOtherProfile);

export default router;
