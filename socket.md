
// Difference:
// Method	Behavior
// io.to(room)	sends to ALL sockets (including sender)
// socket.to(room) excludes current socket


// “I use Socket.IO rooms where each user joins a room using their userId.
// Since a user can have multiple devices, all their sockets join the same room.
// I use socket.to(userId) to emit events, which sends to all devices except the current one.
// This ensures real-time sync across devices without duplicate messages.”


“I track online users using a Map of userId to a Set of socketIds.
A user is considered online if they have at least one active socket.
I emit user_online only when the first socket connects, and user_offline when the last socket disconnects.
I also send an initial list of online users when a client connects.”













io.on("connection", async (socket) => {

  socket.on("join_chat", (userId) => {
    console.log("🚀 ~ userId:", userId);
    if (userId) {
      socket.join(userId);
      onlineUsers.set(userId, socket.id);
      console.log("🚀 ~ server.js:43 ~ onlineUsers:", onlineUsers);
      console.log("✅ User joined chat:", userId);
    }
  });

  socket.on("typing_start", async ({ chatId, senderId ,name }) => {
    console.log("🚀 ~ server.js:53 ~ chatId:", chatId ,senderId ,name);
    let receiverSocketId = [];
    const receiverIds = await getUsersFromChat(chatId);
    console.log("🚀 ~ server.js:67 ~ receiverIds:", receiverIds);
    for (let userId of receiverIds) {
      if (userId.toString() === senderId.toString()) continue;
      receiverSocketId.push(onlineUsers.get(userId.toString()));
    }
    console.log("🚀 ~ server.js:67 ~ receiverSocketId:", receiverSocketId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("typing_start", {
        chatId,
        senderId,
        name,
      });
    }
  });
  socket.on("typing_stop", async (data) => {
    const {chatId, senderId} = data;
    console.log("🚀 ~ server.js:63 ~ chatId:", chatId ,senderId);
    let receiverSocketId = [];
    const receiverIds = await getUsersFromChat(chatId);
    console.log("🚀 ~ server.js:67 ~ receiverIds:", receiverIds);
    for (let userId of receiverIds) {
      if (userId.toString() === socket.id.toString()) continue;
      receiverSocketId.push(onlineUsers.get(userId.toString()));
    }
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("typing_stop", {
        chatId,
        senderId,
      });
    }
  });

  socket.on("send_message", async (data) => {
    console.log("📩 Message received on server:", data);
    const { chatId, sender, text ,name,image} = data;
    try {
      const receiverIds = await getUsersFromChat(chatId);
      console.log("🚀 ~ server.js:70 ~ receiverIds:", receiverIds);
      console.log("🚀 ~ server.js:34 ~ onlineUsers:", onlineUsers);
      let receiverSocketId = [];
      for (let userId of receiverIds) {
        if (userId.toString() === sender.toString()) continue;
        receiverSocketId.push(onlineUsers.get(userId.toString()));
      }
      console.log("🚀 ~ server.js:71 ~ receiverSocketId:", receiverSocketId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receive_message", {
          chatId,
          sender,
          text,
          name,
          image,
        }); 
    
      } else {
        console.log("❌ Receiver not online");
      }

      const newMessage = await Message.create({
        chat: chatId,
        sender,
        text,
        name,
        image,
      });
    } catch (err) {
      console.log(err);
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);

    for (let [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
  });
});