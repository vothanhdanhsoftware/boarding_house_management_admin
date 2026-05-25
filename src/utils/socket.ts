import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../stores/auth.store";

let socket: Socket | null = null;

/**
 * Lấy ra URL socket từ VITE_API_URL (loại bỏ path /api/v1)
 */
export const getSocketUrl = (): string => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
  try {
    const url = new URL(apiUrl);
    console.log("url", url);
    return url.origin; // e.g. "http://localhost:3000"
  } catch (error) {
    console.error("Error parsing API URL:", error);
    return "http://localhost:3000";
  }
};

/**
 * Khởi tạo hoặc lấy ra instance socket singleton
 */
export const getSocket = (): Socket => {
  if (socket) {
    // Nếu token thay đổi, ta cập nhật lại auth token cho socket
    const token = useAuthStore.getState().access_token;
    if (socket.auth && typeof socket.auth === "object") {
      socket.auth.token = token;
    } else {
      socket.auth = { token };
    }
    return socket;
  }

  // const socketUrl = getSocketUrl();
  // const socketUrl = ""
  const socketUrl = "http://localhost:3000";
  const token = useAuthStore.getState().access_token;

  socket = io(socketUrl, {
    auth: {
      token,
    },
    autoConnect: false,
    path: "/api/v1/socket.io",
  });
  return socket;
};

/**
 * Đóng kết nối socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
