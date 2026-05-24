export const chatQueryKeys = {
  conversations: {
    all: ["conversations"] as const,
    list: (params: { search?: string; page?: number; limit?: number }) =>
      [...chatQueryKeys.conversations.all, "list", params] as const,
    detail: (id: number) =>
      [...chatQueryKeys.conversations.all, "detail", id] as const,
  },

  messages: {
    all: ["chat-messages"] as const,
    list: (conversationId: number, page?: number) =>
      [...chatQueryKeys.messages.all, conversationId, page] as const,
    infinite: (conversationId: number) =>
      [...chatQueryKeys.messages.all, "infinite", conversationId] as const,
  },
};
