const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middlewares/errorMiddlewares");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
app.use(express.json());
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const cors = require("cors");
const { Socket } = require("socket.io");
dotenv.config();
connectDB();
app.get("/", (req, res) => {
  res.send("api is running");
});
app.use(cors());

app.use("/api/user", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/message", messageRoutes);
// //......................Deployment.....................
// const ___dirname1 = path.resolve();
// if (process.env.NODE_ENV === "production") {
//   app.use(express.static(path.join(___dirname1, "/frountend/build")));
//   app.get("*", (req, res) => {
//     res.sendFile(path.resolve(___dirname1, "frountend", "build", "index.html"));
//   });
// } else {
//   app.get("/", (req, res) => {
//     res.send("api is running");
//   });
// }
//......................Deployment.....................
app.use(notFound);
app.use(errorHandler);
const PORT = process.env.PORT || 7000;
const server = app.listen(PORT, () => {
  console.log(`server is start at ${PORT}`);
});
const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
  },
});
io.on("connection", (socket) => {
  console.log("connected to socket .io");
  socket.on("setup", (userData) => {
    socket.userData = userData;
    socket.join(userData._id.toString());
    console.log("Socket setup for user", userData._id);
    socket.emit("connected");
  });
  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("user joined room " + room);
  });
  socket.on("typing", (room) => socket.in(room).emit("typing"));
  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));
  socket.on("new message", (newMesageRecieved) => {
    const chat = newMesageRecieved.chat;
    if (!chat || !chat.users) return console.log("chat.users not defined");

    chat.users.forEach((user) => {
      if (user._id.toString() === newMesageRecieved.sender._id.toString()) return;
      socket.in(user._id.toString()).emit("message recieved", newMesageRecieved);
    });
  });

  socket.on("disconnect", () => {
    console.log("USER DISCONNECTED");
    if (socket.userData && socket.userData._id) {
      socket.leave(socket.userData._id.toString());
    }
  });
});
