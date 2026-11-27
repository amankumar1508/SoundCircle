const { Server } = require("socket.io");

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*", // Allows Native Phone OS Connections
    },
  });

  io.on("connection", (socket) => {
    console.log("Device connected to WebSocket Tunnel:", socket.id);

    // Creates the Virtual Room Mesh
    socket.on("join-room", (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined live room: ${roomId}`);
    });

    // Broadcast Play Commands
    socket.on("sync-play", (data) => {
      // Broadcast this data package to everyone else in the exact same room ID
      socket.to(data.roomId).emit("sync-play", data);
    });

    // Broadcast Pause Commands
    socket.on("sync-pause", (data) => {
      socket.to(data.roomId).emit("sync-pause", data);
    });

    socket.on("disconnect", () => {
      console.log("Device disconnected:", socket.id);
    });
  });

  return io;
};

module.exports = setupSocket;