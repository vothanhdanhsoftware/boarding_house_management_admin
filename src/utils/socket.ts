import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../stores/auth.store";

let socketInstance: Socket | null = null;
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
  const socketUrl = getSocketUrl();
  const token = useAuthStore.getState().access_token;
  // Nếu chưa khởi tạo socket lần nào, tiến hành tạo mới
  if (!socketInstance) {
    console.log("🔌 Khởi tạo cấu hình Socket mới với URL:", socketUrl);

    socketInstance = io(socketUrl, {
      path: "/api/v1/socket.io", // Trùng khít với path RedisAdapter Backend
      auth: {
        token: token,
      },
      transports: ["websocket"], // Ép chạy duy nhất websocket để trị dứt điểm lỗi 404 Polling
      autoConnect: false,
    });
  } else {
    // Nếu socket đã tồn tại nhưng user đổi token (Đăng nhập tài khoản khác), cập nhật lại auth token
    if (socketInstance.auth && typeof socketInstance.auth === "object") {
      socketInstance.auth.token = token;
    } else {
      socketInstance.auth = { token };
    }
  }

  return socketInstance;
};

/**
 * Đóng kết nối socket
 */
export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
