import { useCallback, useEffect } from "react";
import type {
  ChatMessage,
  ConversationUpdateData,
  GetConversationsParams,
  MessagesResponse,
} from "../../types/chat";
import { getSocket } from "../../utils/socket";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { chatQueryKeys, queryConfig } from "./queryKeys";
import { chatApi } from "../../api/chat.api";

interface UseChatSocketProps {
  conversationId: number | null;
  onConversationUpdate?: (data: ConversationUpdateData) => void; // Cập nhật lastMessage + unread
}

/**
 * 1. HOOK: Lấy danh sách Chat bên Sidebar
 */
export const useConversations = (params?: GetConversationsParams) => {
  return useQuery({
    queryKey: chatQueryKeys.conversations.list(params),
    queryFn: () => chatApi.getConversations(params),
    staleTime: queryConfig.staleTime,
    gcTime: queryConfig.gcTime,
    // Luôn đảm bảo cuộc trò chuyện mới nhất nằm trên đầu Sidebar
    select: (data) => {
      if (!data) return [];
      return [...data].sort((a, b) => {
        const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return timeB - timeA;
      });
    },
  });
};

/**
 * 2. HOOK: Lấy danh sách tin nhắn của từng cuộc trò chuyện (Infinite Scroll)
 */
export const useChatMessages = (conversationId: number | null) => {
  return useInfiniteQuery({
    queryKey: chatQueryKeys.messages.infinite(Number(conversationId)),
    queryFn: ({ pageParam }) =>
      chatApi.getMessages({
        conversationId: Number(conversationId),
        cursor: pageParam,
      }),
    initialPageParam: undefined as number | undefined,
    enabled: !!conversationId,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: queryConfig.staleTime,
    gcTime: queryConfig.gcTime,
  });
};

export const useChatSocket = ({
  conversationId,
  onConversationUpdate,
}: UseChatSocketProps) => {
  const queryClient = useQueryClient();

  // Dùng useEffect độc lập chỉ để lo việc Connect/Disconnect (Tránh lặp log)
  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) {
      console.log("🔌 Đang kết nối Socket...");
      socket.connect();
    }
  }, []);

  // 1. Lắng nghe socket & Lắng nghe tin nhắn toàn cục
  useEffect(() => {
    const socket = getSocket();

    const handleNewMessage = (message: ChatMessage) => {
      const msgConvId = Number(message.conversationId);
      console.log("📩 Realtime: Nhận tin nhắn mới từ cuộc hội thoại", msgConvId, message);

      queryClient.setQueryData<InfiniteData<MessagesResponse>>(
        chatQueryKeys.messages.infinite(msgConvId),
        (oldData) => {
          if (!oldData) {
            return {
              pages: [
                {
                  data: [message],
                  nextCursor: null,
                },
              ],
              pageParams: [undefined],
            };
          }

          // Kiểm tra trùng lặp tin nhắn trong toàn bộ các trang cache
          const allMessages = oldData.pages.flatMap((page) => page.data);
          if (allMessages.some((m) => m.id === message.id)) return oldData;

          const updatedPages = [...oldData.pages];
          if (updatedPages[0]) {
            updatedPages[0] = {
              ...updatedPages[0],
              data: [...updatedPages[0].data, message],
            };
          }

          return {
            ...oldData,
            pages: updatedPages,
          };
        },
      );
      // Làm mới danh sách hội thoại ở Sidebar để cập nhật tin nhắn mới nhất / thông báo tin nhắn chưa đọc
      queryClient.invalidateQueries({
        queryKey: chatQueryKeys.conversations.all,
        exact: false,
      });
    };
    const handleConversationUpdate = (data: ConversationUpdateData) => {
      console.log("🔄 Conversation updated:", data);

      onConversationUpdate?.(data);
    };

    // 2. Lắng nghe tin nhắn mới từ Server gửi về
    socket.on("new_message", handleNewMessage);
    socket.on("conversation_update", handleConversationUpdate);

    // clean up: Hủy lắng nghe khi unmount hook
    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("conversation_update", handleConversationUpdate);
    };

  }, [onConversationUpdate, queryClient]);

  // 3. Hàm gửi tin nhắn qua Socket (gọi hàm này khi nhấn nút Send)
  const sendSocketMessage = useCallback(
    (content: string) => {
      if (!conversationId || !content.trim()) return;
      const currenSocket = getSocket();

      currenSocket.emit("send_message", { conversationId, content });
    },
    [conversationId], // Bắt buộc phải có conversationId ở đây để tránh lỗi gửi nhầm phòng
  );

  return {
    sendSocketMessage,
  };
};
