import Follow from "../model/follow.js";
import user from "../model/user.js";
export const followUser = async (UserId, targetUserId) => {
  if (UserId === targetUserId) {
    throw new Error("You can't follow yourself");
  }
  const follow = await Follow.create({
    follower: UserId,
    following: targetUserId,
  });
  return follow;
};

export const unfollowUser = async (userId, targetUserId) => {
  const result = await Follow.findOneAndDelete({
    follower: userId,
    following: targetUserId,
  });
  console.log("🚀 ~ follow.service.js:18 ~ unfollowUser ~ result:", result);
  if (!result) {
    throw new Error("Follow not found");
  }
  return result;
};

export const getUserFollowers = async (userId, page) => {
  const limit = 20;
  const skip = (page - 1) * limit;
  const followers = await Follow.find({ following: userId })
    .populate("follower", "username profilePicture")
    .skip(skip)
    .limit(limit);
  return followers.map((item) => item.follower);
};

export const getUserFollowing = async (userId, page) => {
  const limit = 20;
  const skip = (page - 1) * limit;
  const following = await Follow.find({ follower: userId })
    .populate("following", "username profilePicture email ")
    .skip(skip)
    .limit(limit);
  return following.map((item) => item.following);
};

export const getFollowCountService = async (userId) => {
  const [followersCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: userId }),
    Follow.countDocuments({ follower: userId }),
  ]);
  return { followersCount, followingCount };
};

export const getUserListService = async (userId) => {
  // Get all users except the current user
  // retun newest first
  const users = await user.find({ _id: { $ne: userId } }, { password: 0 }).sort({ createdAt: -1 });
  const follow = await Follow.find({ follower: userId });
  const followingIds = follow.map((item) => item.following.toString());

  const updateUsers = users.map((item) => {
    return followingIds.includes(item._id.toString())
      ? { ...item.toObject(), isFollowing: true }
      : { ...item.toObject(), isFollowing: false };
  });
  console.log(updateUsers);
  return updateUsers;
};
