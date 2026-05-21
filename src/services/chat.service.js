import chat from "../model/chat.js";
import user from "../model/user.js";

export const createChatServices = async (member) => {
  // check if chat already exist
  const exist = await chat.findOne({
    member: { $all: member },
    isGroup: false,
    $expr: { $eq: [{ $size: "$member" }, 2] },
  });
  if (exist) {
    return exist;
  }
  // create new chat
  const newChat = await chat.create({
    member,
  });
  return newChat;
};

export const createGroupService = async ({
  currentUserId,
  name,
  description,
  category,
  isPublic,
  member,
}) => {
  // check if group already exist
  const exist = await chat.findOne({
    name,
    isGroup: true,
  });
  if (exist) {
    return exist;
  }
  // create new group
  const newGroup = await chat.create({
    name,
    description,
    isPublic,
    category: category,
    isGroup: true,
    admin: currentUserId,
    member: [...member, currentUserId],
  });
  return newGroup;
};

export const getGroupMembersServices = async (groupId) => {
  const group = await chat.findById(groupId).populate('member', 'username _id email');
  console.log("🚀 ~ chat.service.js:52 ~ getGroupMembersServices ~ group:", group)
  const adminId = group.admin.toString();
  const formattedMembers = group.member.map((user) => ({
    _id: user._id,
    username: user.username,
    email: user.email,
    admin: user._id.toString() === adminId,
  }));
  console.log("🚀 ~ chat.service.js:58 ~ getGroupMembersServices ~ formattedMembers:", formattedMembers)
  return { groupId:groupId, name: group.name , description: group.description,category: group.category, members:formattedMembers};
};
