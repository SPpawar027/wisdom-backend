import req from "express/lib/request.js";
import {
  createCommentService,
  createPostService,
  deleteCommentService,
  deletePostService,
  getCommentsService,
  getFeedPostsService,
  getPostService,
  getUserPostsService,
  likePostService,
} from "../services/post.service.js";
import cloudinary from "../config/cloudinary.js";
import crypto from "crypto";

export const getUploadSignature = (req, res) => {
  const timestamp = Math.round(new Date().getTime() / 1000);

  const paramsToSign = `timestamp=${timestamp}&folder=wisdom_posts`;

  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign + process.env.CLOUDINARY_API_SECRET)
    .digest("hex");

  res.json({
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
};


const createPost = async (req, res) => {
  const { caption } = req.body;
  console.log("🚀 ~ post.controller.js:6 ~ createPost ~ req.body:", req.body);
  const userId = req.user.id;
  const files = req.files;
  console.log("🚀 ~ post.controller.js:20 ~ createPost ~ files:", files)
  if (!caption && !files) {
    return res.status(400).json({ message: "Caption or image is required" });
  }
  try {
    let imageUrls = [];
    if (files && files.length > 0) {
      const uploadPromises = files.map((file) => {
        const base64 = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
        return cloudinary.uploader.upload(base64, {
          folder: "wisdom_posts",
          use_filename: true,
        });
      });
        const results = await Promise.all(uploadPromises);
        console.log("🚀 ~ createPost ~ results:", results)
        // remove the similar part only send the end point
        // store public id and url
        // https://res.cloudinary.com/dbwoillso/image/upload/v1775218039/n2uzmavihhrwsmzqn0cc.jpg
        imageUrls = results.map((result) => {return {public_id: result.public_id, url: result.url.split("/upload/")[1]}});
      }
      console.log("🚀 ~ post.controller.js:37 ~ createPost ~ imageUrls:", imageUrls)
    const response = await createPostService({ caption, image: imageUrls, userId });
    return res.status(201).json({ message: "Post created successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:14 ~ createPost ~ error:", error);
    res
      .status(500)
      .json({ message: "post upload failed", error: error.message });
  }
};

const getUserPosts = async (req, res) => {
  const userId = req.params.userId;
  try {
    const response = await getUserPostsService(userId);
    res.status(200).json({ message: "Posts fetched successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:28 ~ getUserPosts ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const getFeedPosts = async (req, res) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  try {
    const response = await getFeedPostsService(userId, skip, limit);
    res
      .status(200)
      .json({ message: "Feed posts fetched successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:42 ~ getFeedPosts ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const getPost = async (req, res) => {
  const postId = req.params.id;
  try {
    const response = await getPostService(postId);
    res.status(200).json({ message: "Post fetched successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:56 ~ getPost ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const deletePost = async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;
  try {
    const response = await deletePostService(postId, userId);
    res.status(200).json({ message: "Post deleted successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:74 ~ deletePost ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const likePost = async (req, res) => {
  const postId = req?.params?.id;
  const userId = req?.user?.id;
  try {
    const response = await likePostService(postId, userId);
    res.status(200).json({ message: "Post liked successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:88 ~ likePost ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const createComment = async (req, res) => {
  console.log(req.user);
  const userId = req?.user?.id;
  const postId = req?.params?.postId;
  const text = req?.body?.text;
  console.log(userId, postId, text);
  try {
    const response = await createCommentService(userId, postId, text);
    res.status(200).json({ message: "comment successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:102 ~ createComment ~ error:", error);
    return res.status(400).json({ error: error.message });
  }
};
export const getComments = async (req, res) => {
  const postId = req.params.postId;
  try {
    const response = await getCommentsService(postId);
    res
      .status(200)
      .json({ message: "Comments fetched successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:112 ~ getComments ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const deleteComment = async (req, res) => {
  const commentId = req.params.commentId;
  const userId = req.user.id;
  try {
    const response = await deleteCommentService(commentId, userId);
    res.status(200).json({ message: "Comment deleted successfully", response });
  } catch (error) {
    console.log("🚀 ~ post.controller.js:128 ~ deleteComment ~ error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export default {
  createPost,
  getUploadSignature,
  getUserPosts,
  getFeedPosts,
  getPost,
  deletePost,
  likePost,
  createComment,
  getComments,
  deleteComment,
};