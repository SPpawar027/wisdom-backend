import chat from "../model/chat.js";
import {
  createChatServices,
  createGroupService,
  getGroupMembersServices,
} from "../services/chat.service.js";
import {
  getGroupMessageServices,
  getMessagesServices,
} from "../services/message.service.js";
const onlineUsers = new Map();

// userId → socketId mapping store ho raha hai
// io.on("connection", (socket) => {
//   socket.on("join", (userId) => {
//     onlineUsers.set(userId, socket.id);
//   });
// });

// socket.on("send_message", async (data) => {
//   const { sender, receiver, text } = data;
//   // save in Db
//   const message = await message.create({
//     sender,
//     receiver,
//     message,
//   });
//   // send message to receiver
//   const receiverSocketId = onlineUsers.get(receiver);

//   if (receiverSocketId) {
//     io.to(receiverSocketId).emit("receive_message", message);
//   }
// });

// io.on("connection", (socket) => {
//   console.log("✅ User connected:", socket.id);

//   socket.on("join", (userId) => {
//     console.log("👤 User joined:", userId);
//   });

//   socket.on("send_message", (data) => {
//     console.log("📩 Message received on server:", data);

//     const { receiver } = data;

//     const receiverSocketId = onlineUsers.get(receiver);

//     console.log("🔍 Receiver socket:", receiverSocketId);

//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("receive_message", data);
//       console.log("📤 Message sent to receiver");
//     } else {
//       console.log("❌ Receiver not online");
//     }
//   });

//   socket.on("disconnect", () => {
//     console.log("❌ User disconnected:", socket.id);
//   });
// });

export const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.otherUserId;
    const messages = await getMessagesServices(otherUserId);
    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const getGroupMessages = async (req, res) => {
  const groupId = req.params.groupId;
  const currentUserId = req.user.id;
  try {
    const messages = await getGroupMessageServices(groupId, currentUserId);
    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const createChat = async (req, res) => {
  const currentUserId = req.user.id;
  const otherUserId = req.params.otherUserId;
  try {
    const newChat = await createChatServices([currentUserId, otherUserId]);
    res.status(200).json({
      success: true,
      newChat,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

// create group
export const createGroupChat = async (req, res) => {
  const currentUserId = req.user.id;
  const { name, description, category, isPublic, member } = req.body;
  try {
    const newGroup = await createGroupService({
      currentUserId,
      name,
      description,
      category,
      isPublic,
      member,
    });
    res.status(200).json({
      status: 200,
      success: true,
      newGroup,
    });
  } catch (err) {
    console.log("🚀 ~ createGroupChat ~ err:", err);

    console.log(err);
  }
};

export const getGroupChat = async (req, res) => {
  const currentUserId = req.user.id;
  try {
    const groups = await chat.find({
      isGroup: true,
      member: currentUserId,
    });
    console.log(
      "🚀 ~ message.controller.js:141 ~ getGroupChat ~ groups:",
      groups,
    );
    res.status(200).json({
      success: true,
      groups,
      status: 200,
    });
  } catch (err) {
    console.log(err);
  }
};

export const getUsersFromChat = async (chatId) => {
  try{
    console.log("🚀 ~ message.controller.js:162 ~ getUsersFromChat ~ chatId:", chatId)
    const chatData = await chat.findById(chatId);
    return chatData.member; // array of userIds
  }catch(error){
    console.log(error);
  }
};

// members of group chat
export const getGroupMembers = async(req,res)=>{
  // console.log("🚀 ~ message.controller.js:174 ~ getGroupMembers ~ req:", req.params)
  const groupId = req.params.groupId;
    console.log("🚀 ~ message.controller.js:176 ~ getGroupMembers ~ groupId:", groupId)
    try{
      const result = await getGroupMembersServices(groupId)
      console.log("🚀 ~ message.controller.js:179 ~ getGroupMembers ~ result:", result)
      return res.status(200).json({ 
        success: true,
        result: result
      })
    }catch(error){
    console.log(error);
  }
}
