import Message from "../model/message.js";

export const getMessagesServices = async (chatId) => {
  // const response = await Message.find({
  //   $or: [
  //     { sender: currentUserId, receiver: otherUserId },
  //     { sender: otherUserId, receiver: currentUserId },
  //   ],
  // })
  const response = await Message.find({
    chat: chatId,
  })
    .sort({ createdAt: 1 }) // oldest first (chat UI)
    .limit(100); // paginaton
  console.log(
    "🚀 ~ message.service.js:15 ~ getMessagesServices ~ response:",
    response,
  );
  return response;
};

export const getGroupMessageServices = async (groupId, currentUserId) => {
  // if current user is present or not in group then show messages of group otherwise error
  const response = await Message.find({
    chat: groupId,
  })
    .sort({ createdAt: 1 }) // oldest first (chat UI)
    .limit(100) // pagination
    .populate("sender", "name email");
  console.log(
    "🚀 ~ message.service.js:34 ~ getGroupMessageServices ~ response:",
    response,
  );
  return response;
};
