import mongoose from "mongoose";
import Comment from "../model/comment.js";
import Follow from "../model/follow.js";
import like from "../model/like.js";
import Post from "../model/post.js";

export const createPostService = async ({ caption, image, userId }) => {
  const post = await Post.create({ caption, image, user: userId });
  return post;
};

export const getUserPostsService = async (userId) => {
  // const following = await Follow.find({
  //   follower: userId,
  // }).select("following");
  const posts = await Post.find({
    user: userId,
  })
    .populate("user", "username")
    .sort({ createdAt: -1 })
    .limit(10);
  return posts;
};

export const getFeedPostsService = async (userId, skip, limit) => {
  const id = new mongoose.Types.ObjectId(userId);
  // find follower
  const following = await Follow.find({
    follower: userId,
  }).select("following");

  // convert to array with it own id
  const followingIds = following.map((item) => item.following);
  followingIds.push(id);
  console.log(
    "🚀 ~ post.service.js:35 ~ getFeedPostsService ~ followingIds:",
    followingIds,
  );

  // find post of individuals and following by id
  // old method
  // const posts = await Post.find({
  //   user: { $in: followingIds },
  // })
  //   .sort({ createdAt: -1 })
  //   .skip(skip)
  //   .limit(limit)
  //   .lean();
  const post = await Post.aggregate([
    {
      $match: {
        user: { $in: followingIds },
      },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $skip: skip,
    },
    {
      $limit: limit,
    },
    // join user data
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    // unwind: to extract user object from array
    {
      $unwind: "$user",
    },
    // project: to select only required fields
    // get latest comment
    {
      $lookup: {
        from: "comments",
        let: { postId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$post", "$$postId"] } } },
          { $sort: { createdAt: -1 } },
          { $limit: 2 },
        ],
        as: "latestComments",
      },
    },
    // ✅ THIS IS THE KEY PART
    {
      $lookup: {
        from: "likes",
        let: { postId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [{ $eq: ["$post", "$$postId"] }, { $eq: ["$user", id] }],
              },
            },
          },
        ],
        as: "likedByCurrentUser",
      },
    },
    {
      $addFields: {
        isLiked: {
          $gt: [{ $size: "$likedByCurrentUser" }, 0],
        },
      },
    },
  ]);
  return post;
};

export const getPostService = async (postId) => {
  const post = await Post.findById(postId).populate("User", "username");
  return post;
};

export const deletePostService = async (postId, userId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new Error("Post not found");
  }
  if (post.user.toString() !== userId) {
    throw new Error("You are not authorized to delete this post");
  }
  await post.deleteOne();
  return { message: "Post deleted successfully" };
};

export const likePostService = async (postId, userId) => {
  const existinglike = await like.findOne({
    user: userId,
    post: postId,
  });
  if (existinglike) {
    // suggested
    // await existinglike.deleteOne();
    // return { message: "Post unliked successfully" };

    await like.deleteOne({ _id: existinglike._id });
    await Post.findByIdAndUpdate(postId, {
      $inc: { likesCount: -1 },
    });
    return { message: "Post unliked successfully" };
  }
  await like.create({
    user: userId,
    post: postId,
  });
  await Post.findByIdAndUpdate(postId, {
    $inc: { likesCount: 1 },
  });
  return { message: "Post liked successfully" };
};

export const createCommentService = async (userId, postId, text) => {
  const comment = await Comment.create({
    user: userId,
    post: postId,
    text,
  });
  await Post.findByIdAndUpdate(postId, {
    $inc: { commentsCount: 1 },
  });
  return comment;
};

export const getCommentsService = async (postId) => {
  const comments = await Comment.find({ post: postId })
    .populate("user", "username profilePicture")
    .sort({ createdAt: -1 })
    .limit(10);
  return comments;
};

export const deleteCommentService = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new Error("Comment not found");
  }
  if (comment.user.toString() !== userId) {
    throw new Error("You are not authorized to delete this comment");
  }
  await comment.deleteOne();
  await Post.findByIdAndUpdate(comment.post, {
    $inc: { commentsCount: -1 },
  });
  return { message: "Comment deleted successfully" };
};
