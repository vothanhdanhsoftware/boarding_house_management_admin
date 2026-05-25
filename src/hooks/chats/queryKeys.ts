import type { GetConversationsParams } from "../../types/chat";

export const queryConfig = {
  staleTime: 1000 * 30, // 30 giây dữ liệu tạm coi là cũ
  gcTime: 1000 * 60 * 5, // 5 phút xóa cache nếu không dùng
};

export const chatQueryKeys = {
  conversations: {
    all: ["chat-conversations"] as const,
    lists: () => [...chatQueryKeys.conversations.all, "list"] as const,
    list: (params?: GetConversationsParams) =>
      [
        ...chatQueryKeys.conversations.lists(),
        {
          search: params?.search ?? "",
          limit: params?.limit ?? 20,
          page: params?.page ?? 1,
        },
      ] as const,
    details: () => [...chatQueryKeys.conversations.all, "detail"] as const,
    detail: (conversationId: number) =>
      [...chatQueryKeys.conversations.details(), conversationId] as const,
  },

  messages: {
    all: ["chat-messages"] as const,
    lists: () => [...chatQueryKeys.messages.all, "list"] as const,
    infinite: (conversationId: number) =>
      [...chatQueryKeys.messages.lists(), { conversationId }] as const,
  },
};
