import { request } from "../utils/request";
import type {
  Conversation,
  ChatMessage,
  ConversationListResponse,
  CreatePrivateConversationRequest,
  GetMessagesParams,
  MessagesResponse,
  SendMessageRequest,
  GetConversationsParams,
} from "../types/chat";

export const chatApi = {
  getConversations: (
    params?: GetConversationsParams,
  ): Promise<ConversationListResponse> =>
    request.get("/chat/conversations", { params }),

  createPrivateConversation: (
    data: CreatePrivateConversationRequest,
  ): Promise<Conversation> => request.post("/chat/conversations/private", data),

  getMessages: (params: GetMessagesParams): Promise<MessagesResponse> =>
    request.get(`/chat/messages/${params.conversationId}`, {
      params: { cursor: params.cursor },
    }),

  sendMessage: (data: SendMessageRequest): Promise<ChatMessage> =>
    request.post("/chat/messages", data),
};
