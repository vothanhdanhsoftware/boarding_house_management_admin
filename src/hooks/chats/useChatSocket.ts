import { useCallback, useEffect } from "react";
import type { ChatMessage } from "../../types/chat";
import { getSocket } from "../../utils/socket";

interface UseChatSocketProps {
  conversationId: number;
  onNewMessageReceived: (message: ChatMessage) => void;
}

export const useChatSocket = ({
  conversationId,
  onNewMessageReceived,
}: UseChatSocketProps) => {
  const socket = getSocket();

  // 1. Lắng nghe socket & Lắng nghe tin nhắn toàn cục
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const handleNewMessage = (message: ChatMessage) => {
      if (
        conversationId &&
        Number(message.conversationId) === Number(conversationId)
      ) {
        console.log(
          "✅ Trùng khớp ID phòng chat hiện tại! Tiến hành đẩy vào UI.",
        );
        onNewMessageReceived(message);
      } else {
        console.log(
          `⚠️ Bị từ chối hiển thị do lệch phòng: Đang mở ${conversationId} nhưng tin nhắn thuộc về ${message.conversationId}`,
        );
      }
    };

    // 2. Lắng nghe tin nhắn mới từ Server gửi về
    socket.on("new_message", handleNewMessage);

    // clean up: Hủy lắng nghe khi unmount hook
    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [conversationId, onNewMessageReceived, socket]);

  // 2. Tự động Join/Leave Room khi người dùng đổi cuộc trò chuyện
  useEffect(() => {
    if (!conversationId) return;

    // Bắn sự kiện join phòng lên server
    socket.emit("join_conversation", {
      conversationId: Number(conversationId),
    });
    console.log(`📡 Socket yêu cầu vào phòng: conversation_${conversationId}`);
    return () => {
      socket.emit("leave_conversation", conversationId);
    };
  }, [conversationId, socket]);

  // 3. Hàm gửi tin nhắn qua Socket (gọi hàm này khi nhấn nút Send)
  const sendSocketMessage = useCallback(
    (content: string) => {
      if (!conversationId || !content.trim()) return;
      // Emit sự kiện gửi tin nhắn lên server
      socket.emit("send_message", { conversationId, content });
    },
    [conversationId, socket],
  );

  return {
    sendSocketMessage,
    isConnected: socket.connected,
  };
};
