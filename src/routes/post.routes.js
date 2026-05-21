import express from "express";
import postController from "../controllers/post.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../config/multer.js";
const router = express.Router();

// router.post("/create", authMiddleware, upload.array("image",6), postController.createPost);
router.post("/create", authMiddleware, postController.getUploadSignature);
router.get("/feed", authMiddleware, postController.getFeedPosts);
router.get("/post/:id", authMiddleware, postController.getPost);
router.delete("/post/:id", authMiddleware, postController.deletePost);
// like
router.post("/like/:id", authMiddleware, postController.likePost);
// comment
router.post("/comments/:postId", authMiddleware, postController.createComment);
router.get("/comments/:postId", authMiddleware, postController.getComments);
router.delete(
  "/comments/:commentId",
  authMiddleware,
  postController.deleteComment,
);

router.get("/:userId", authMiddleware, postController.getUserPosts);
export default router;
