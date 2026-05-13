const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  transports: ["websocket", "polling"],
});

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

const rooms = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("broadcaster-join", ({ roomId }) => {
    if (!rooms[roomId]) rooms[roomId] = { broadcaster: null, viewers: [] };
    rooms[roomId].broadcaster = socket.id;
    socket.join(roomId);
    socket.roomId = roomId;
    socket.role = "broadcaster";
    socket.to(roomId).emit("broadcaster-ready");
  });

  socket.on("viewer-join", ({ roomId }) => {
    if (!rooms[roomId]) rooms[roomId] = { broadcaster: null, viewers: [] };
    rooms[roomId].viewers.push(socket.id);
    socket.join(roomId);
    socket.roomId = roomId;
    socket.role = "viewer";
    const bcastId = rooms[roomId].broadcaster;
    if (bcastId) {
      io.to(bcastId).emit("viewer-request", { viewerId: socket.id });
    } else {
      socket.emit("waiting-for-broadcaster");
    }
  });

  socket.on("offer", ({ to, offer }) => io.to(to).emit("offer", { from: socket.id, offer }));
  socket.on("answer", ({ to, answer }) => io.to(to).emit("answer", { from: socket.id, answer }));
  socket.on("ice-candidate", ({ to, candidate }) => io.to(to).emit("ice-candidate", { from: socket.id, candidate }));

  socket.on("disconnect", () => {
    const roomId = socket.roomId;
    if (!roomId || !rooms[roomId]) return;
    if (socket.role === "broadcaster") {
      rooms[roomId].broadcaster = null;
      io.to(roomId).emit("broadcaster-disconnected");
    } else {
      rooms[roomId].viewers = rooms[roomId].viewers.filter(id => id !== socket.id);
      const bcastId = rooms[roomId].broadcaster;
      if (bcastId) io.to(bcastId).emit("viewer-left", { viewerId: socket.id });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server on port ${PORT}`));
