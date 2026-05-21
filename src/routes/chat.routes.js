import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  createChat,
  createGroupChat,
  getGroupChat,
  getGroupMembers,
  getGroupMessages,
  getMessages,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/messages/:otherUserId", authMiddleware, getMessages);
router.post("/create/:otherUserId", authMiddleware, createChat);
// group created
router.post("/group", authMiddleware, createGroupChat);
router.get("/groups", authMiddleware, getGroupChat);
router.get("/group/:groupId", authMiddleware, getGroupMessages);
router.get("/group/:groupId/details", authMiddleware, getGroupMembers);
export default router;
