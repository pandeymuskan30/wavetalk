import dotenv from "dotenv";
dotenv.config();


import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { db } from "./firebase.js";
import uploadRoutes from "./upload.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
  })
);app.use(express.json());
app.use("/api", uploadRoutes);

app.get("/", (req, res) => {
  res.send("✅ WaveTalk Backend is running");
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST"],
  },
});

io.on("connection", async (socket) => {
  console.log("🟢 User connected:", socket.id);

  try {
    const snapshot = await db.collection("channels").get();

    const channels = snapshot.docs.map(
      (doc) => doc.data().name
    );

    socket.emit(
      "channels-updated",
      channels
    );
  } catch (err) {
    console.error(err);
  }

  // ================= JOIN CHANNEL =================
  socket.on(
    "join-channel",
    async ({ channel, user }) => {
      try {
        socket.join(channel);

        console.log(
          `${user} joined ${channel}`
        );

        const snapshot = await db
          .collection("messages")
          .where(
            "channel",
            "==",
            channel
          )
          .get();

        const messages =
          snapshot.docs.map((doc) =>
            doc.data()
          );

        messages.sort(
          (a, b) =>
            new Date(a.time) -
            new Date(b.time)
        );

        socket.emit(
          "previous-messages",
          messages
        );
      } catch (err) {
        console.error(
          "Join channel error:",
          err.message
        );
      }
    }
  );

  // ================= SEND MESSAGE =================
  socket.on(
    "message",
    async ({
      channel,
      text,
      user,
      file,
    }) => {
      try {
        const message = {
          sender: user,
          text: text || "",
          file: file || null,
          channel,
          system: false,
          time:
            new Date().toISOString(),
        };

        console.log(
          "MESSAGE RECEIVED:",
          message
        );

        await db
          .collection("messages")
          .add(message);

        io.to(channel).emit(
          "message",
          message
        );
      } catch (err) {
        console.error(
          "Message send error:",
          err.message
        );
      }
    }
  );

  // ================= CREATE CHANNEL =================
  socket.on(
    "create-channel",
    async (channelName) => {
      try {
        const exists = await db
          .collection("channels")
          .where(
            "name",
            "==",
            channelName
          )
          .get();

        if (exists.empty) {
          await db
            .collection("channels")
            .add({
              name: channelName,
              createdAt:
                new Date().toISOString(),
            });
        }

        const snapshot =
          await db
            .collection("channels")
            .get();

        const channels =
          snapshot.docs.map(
            (doc) =>
              doc.data().name
          );

        io.emit(
          "channels-updated",
          channels
        );
      } catch (err) {
        console.error(
          "Create channel error:",
          err.message
        );
      }
    }
  );

  // ================= DELETE CHANNEL =================
  socket.on(
    "delete-channel",
    async (channelName) => {
      try {
        const snapshot = await db
          .collection("channels")
          .where(
            "name",
            "==",
            channelName
          )
          .get();

        await Promise.all(
          snapshot.docs.map((doc) =>
            doc.ref.delete()
          )
        );

        const messagesSnapshot =
          await db
            .collection("messages")
            .where(
              "channel",
              "==",
              channelName
            )
            .get();

        await Promise.all(
          messagesSnapshot.docs.map(
            (doc) =>
              doc.ref.delete()
          )
        );

        const updatedSnapshot =
          await db
            .collection("channels")
            .get();

        const channels =
          updatedSnapshot.docs.map(
            (doc) =>
              doc.data().name
          );

        io.emit(
          "channels-updated",
          channels
        );
      } catch (err) {
        console.error(
          "Delete channel error:",
          err.message
        );
      }
    }
  );

  // ================= DELETE MESSAGE =================
  socket.on(
    "delete-message",
    async (message) => {
      try {
        const snapshot = await db
          .collection("messages")
          .where(
            "text",
            "==",
            message.text
          )
          .where(
            "sender",
            "==",
            message.sender
          )
          .where(
            "time",
            "==",
            message.time
          )
          .get();

        await Promise.all(
          snapshot.docs.map((doc) =>
            doc.ref.delete()
          )
        );

        io.to(
          message.channel
        ).emit(
          "message-deleted",
          message
        );
      } catch (err) {
        console.error(
          "Delete message error:",
          err.message
        );
      }
    }
  );

  socket.on("disconnect", () => {
    console.log(
      "🔴 User disconnected:",
      socket.id
    );
  });
});

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});