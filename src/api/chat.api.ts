import { request } from "../utils/request";
import type { Conversation, ChatMessage } from "../types/chat";

export interface GetConversationsParams {
  search?: string;
}

export interface GetMessagesParams {
  conversationId: number;
  cursor?: number; // id tin nhắn cuối để load thêm (infinite scroll)
}

export interface SendMessageRequest {
  conversationId: number;
  content?: string;
  type?: "TEXT" | "IMAGE" | "FILE" | "AUDIO";
  mediaUrl?: string;
  replyToId?: number;
}

export interface CreatePrivateConversationRequest {
  userId: number; // userId của người muốn chat cùng
}

export interface MarkReadRequest {
  conversationId: number;
}

export interface ReactMessageRequest {
  messageId: number;
  emoji: string;
}

export type ConversationListResponse = Conversation[];

export interface MessagesResponse {
  data: ChatMessage[];
  nextCursor: number | null;
}

export const chatApi = {
  /** Lấy danh sách conversation của user hiện tại */
  getConversations: (): Promise<ConversationListResponse> =>
    request.get("/chat/conversations"),

  /** Tạo conversation 1-1 với user khác (tìm hoặc tạo mới) */
  createPrivateConversation: (
    data: CreatePrivateConversationRequest,
  ): Promise<Conversation> => request.post("/chat/conversations/private", data),

  /** Lấy danh sách messages theo conversationId (cursor-based) */
  getMessages: (params: GetMessagesParams): Promise<MessagesResponse> =>
    request.get(`/chat/messages/${params.conversationId}`, {
      params: { cursor: params.cursor },
    }),

  /** Gửi tin nhắn mới */
  sendMessage: (data: SendMessageRequest): Promise<ChatMessage> =>
    request.post("/chat/messages", data),
};
