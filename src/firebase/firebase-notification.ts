import { getToken, onMessage, type Unsubscribe } from "firebase/messaging";
import { messaging } from "./firebase";
import { deviceApi } from "../api/device.api";

export async function requestNotificationPermission() {
  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    console.warn("⚠️ Notification permission denied");
    return null;
  }

  // Đăng ký Service Worker
  const registration = await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
  );

  const token = await getToken(messaging, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });

  return token;
}

/**
 * Kiểm tra và đồng bộ Token với Server khi App khởi chạy
 * (Thay vì dùng setInterval 5 phút tốn CPU/Pin)
 */
export async function syncFcmTokenWithServer() {
  try {
    if (Notification.permission !== "granted") return;

    const register = await navigator.serviceWorker.ready;
    const newToken = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: register,
    });

    const savedToken = localStorage.getItem("fcm_token");

    // Chỉ gọi API khi Token thay đổi hoặc chưa từng lưu
    if (newToken && newToken !== savedToken) {
      await deviceApi.registerDevice({
        token: newToken,
        platform: "WEB",
        deviceName: navigator?.userAgent,
      });

      localStorage.setItem("fcm_token", newToken);
      console.log("✅ FCM Token synced with server");
    }
  } catch (error) {
    console.error("❌ Token sync failed:", error);
  }
}

export function listenForegroundNotification(
  navigateFn?: (path: string) => void,
): Unsubscribe | void {
  onMessage(messaging, (payload) => {
    console.log("🔔 Foreground notification received:", payload);
    const title =
      payload.notification?.title || payload.data?.title || "Thông báo";
    const body = payload.notification?.body || payload.data?.body || "";
    const conversationId = payload.data?.conversationId;

    // Kiểm tra quyền hiển thị thông báo trình duyệt
    if (Notification.permission === "granted") {
      const notification = new Notification(title, {
        body: body,
        icon: "/favicon.svg",
        data: payload.data,
      });

      notification.onclick = (event) => {
        event.preventDefault(); // Ngăn chặn hành vi mặc định (mở tab mới)
        window.focus(); // Đưa tab hiện tại lên trước
        notification.close();

        if (conversationId) {
          // Dùng navigate của React Router để tránh reload toàn bộ trang
          const targetPath = `/admin/chat?conversationId=${conversationId}`;
          if (navigateFn) {
            navigateFn(targetPath);
          } else {
            window.location.href = targetPath;
          }
        }
      };
    }
  });
}
