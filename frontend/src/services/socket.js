import { io } from "socket.io-client";

let socket;

export const connectSocket = () => {
  const token = localStorage.getItem("tripsync_token");

  if (!token) return null;

  if (socket?.connected) return socket;

  if (socket) {
    socket.disconnect();
  }

  socket = io(
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
      "http://localhost:5000",
    {
      auth: { token },
      reconnection: true,
    },
  );

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
