import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { Server } from "socket.io";
import http from "http";
import Message from "./model/message.js";
import console from "console";
import { getUsersFromChat } from "./controllers/message.controller.js";

connectDB();
// 2. Create the foundational HTTP server and tell it to use Express for regular routes.
// In short, you need the http server because it provides the single entry point on a single port for both your traditional
// REST API (handled by Express) and your real-time WebSocket connections (handled by Socket.IO). They share the same server foundation.
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

// 3. Create a new Socket.IO server and tell it to "piggyback" on the HTTP server.
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// 4. Start the foundational HTTP server. Now it's listening for BOTH
//    - Regular API requests (which go to Express)
//    - Real-time connection requests (which go to Socket.IO)
server.listen(PORT, () => {
  console.log("socket Server running", PORT);
});
const onlineUsers = new Map();
// Jab bhi koi user connect karega → ye function chalega

io.on("connection", async (socket) => {
  socket.on("join_chat", (userId) => {
    console.log("🚀 ~ server.js:39 ~ userId:", userId)
    if (userId) {
      socket.join(userId);
      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);
      console.log("✅ Online users:", onlineUsers);
      console.log("✅ User joined chat:", userId);
    }
  });

  socket.on("typing_start", async ({ chatId, sender, name }) => {
    // console.log("🚀 ~ server.js:53 ~ chatId:", chatId, sender, name);
    const receiverIds = await getUsersFromChat(chatId);
    receiverIds.forEach((userId) => {
      if (userId.toString() !== sender.toString()) {
        socket.to(userId.toString()).emit("typing_start", {
          chatId,
          sender,
          name,
        });
      }
    });
    // for (let userId of receiverIds) {
    //   if (userId.toString() === senderId.toString()) continue;
    //   receiverSocketId.push(onlineUsers.get(userId.toString()));
    // }
    // console.log("🚀 ~ server.js:67 ~ receiverSocketId:", receiverSocketId)
    // if (receiverSocketId) {
    //   io.to(receiverSocketId).emit("typing_start", {
    //     chatId,
    //     senderId,
    //     name,
    //   });
    // }
  });
  socket.on("typing_stop", async (data) => {
    const { chatId, sender } = data;
    console.log("🚀 ~ server.js:63 ~ chatId:", chatId, sender);
    const receiverIds = await getUsersFromChat(chatId);
    console.log("🚀 ~ server.js:80 ~ receiverIds:", receiverIds)

    receiverIds.forEach((userId) => {
      if (userId.toString() !== sender?.toString()) {
        socket.to(userId.toString()).emit("typing_stop", {
          chatId,
          sender,
        });
      }
    });
    // for (let userId of receiverIds) {
    //   if (userId.toString() === socket.id.toString()) continue;
    //   receiverSocketId.push(onlineUsers.get(userId.toString()));
    // }
    // if (receiverSocketId) {
    //   io.to(receiverSocketId).emit("typing_stop", {
    //     chatId,
    //     senderId,
    //   });
    // }
  });

  socket.on("send_message", async (data) => {
    const { chatId, sender, text, name, image } = data;
    try {
      const receiverIds = await getUsersFromChat(chatId);
      receiverIds.forEach((userId) => {
        socket.to(userId.toString()).emit("receive_message", {
          chatId,
          sender,
          text,
          name,
          image,
        });
      });
      // for (let userId of receiverIds) {
      //   if (userId.toString() === sender.toString()) continue;
      //   receiverSocketId.push(onlineUsers.get(userId.toString()));
      // }
      // if (receiverSocketId) {
      //   io.to(receiverSocketId).emit("receive_message", {
      //     chatId,
      //     sender,
      //     text,
      //     name,
      //     image,
      //   });

      // } else {
      //   console.log("❌ Receiver not online");
      // }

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

    for (let [userId, sockets] of onlineUsers.entries()) {
      if (sockets.has(socket.id)) {
        onlineUsers.delete(socket.id);
        console.log("❌ User disconnected:", userId);
        console.log("❌ Online users:", onlineUsers);
        // 🔥 If no sockets left → user is offline
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
        }
        // Optional: notify others that user is offline
        io.to(userId).emit("user_offline", userId);
        break;
      }
    }
  });
});

// Difference:
// Method	Behavior
// io.to(room)	sends to ALL sockets (including sender)
// socket.to(room) excludes current socket

// “I use Socket.IO rooms where each user joins a room using their userId.
// Since a user can have multiple devices, all their sockets join the same room.
// I use socket.to(userId) to emit events, which sends to all devices except the current one.
// This ensures real-time sync across devices without duplicate messages.”

// ==================
// ❗ socket connection
// io.on("connection", (socket) => {
//   console.log("🔥 Socket connected:", socket.id);

//   socket.on("join", (userId) => {
//     console.log("👤 User joined:", userId);
//   });

//   socket.on("send_message", (data) => {
//     console.log("📩 Message received:", data);
//   });
// });
