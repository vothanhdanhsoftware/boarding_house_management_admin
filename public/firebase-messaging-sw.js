console.log("🔥 SW Loaded");
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyAc6fnZc6fUukXZbb8_hpj8Is4o9SsihJY",
  authDomain: "boarding-house-managemen-fd026.firebaseapp.com",
  projectId: "boarding-house-managemen-fd026",
  storageBucket: "boarding-house-managemen-fd026.firebasestorage.app",
  messagingSenderId: "866000468247",
  appId: "1:866000468247:web:bc5166c8eae42335f41f52",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("🔥 Background Payload received:", payload);

  // Nếu notification đã được Firebase tự show thì return luôn để tránh trùng
  if (payload.notification) return;
  
  const notificationTitle = payload.notification?.title || "Thông báo mới";
  const notificationOptions = {
    body: payload.data?.body || "",
    icon: "/favicon.svg",
    badge: "/favicon.svg",
    data: payload.data || {},
    vibrate: [200, 100, 200],
  };
  
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Xử lý khi user click vào notification
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const conversationId = data.conversationId;

  // Mở hoặc focus vào cửa sổ app
  const urlToOpen = conversationId
    ? `/admin/chat?conversationId=${conversationId}`
    : "/admin";

  const targetUrl = new URL(urlToOpen, self.location.origin).href;

  const openApp = async () => {
    const clients = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    // Nếu đã có tab app đang mở, focus và navigate đến URL đó
    for (const client of clients) {
      if (client.url.includes(self.location.origin) && "focus" in client) {
        await client.focus();
        if (client.url !== targetUrl) {
          await client.navigate(targetUrl);
        }
        return;
      }
    }

    // Nếu không có tab nào, mở tab mới
    if (self.clients.openWindow) {
      await self.clients.openWindow(url);
    }
  };

  event.waitUntil(openApp());
});

