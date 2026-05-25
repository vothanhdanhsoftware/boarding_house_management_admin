// ==========================================
// ENUMS
// ==========================================
export const ConversationType = {
  INDIVIDUAL: "INDIVIDUAL",
  GROUP: "GROUP",
} as const;

export type ConversationType =
  (typeof ConversationType)[keyof typeof ConversationType];

export const ChatMemberRole = {
  MEMBER: "MEMBER",
  ADMIN: "ADMIN",
} as const;

export type ChatMemberRole =
  (typeof ChatMemberRole)[keyof typeof ChatMemberRole];

export const ChatMessageType = {
  TEXT: "TEXT",
  IMAGE: "IMAGE",
  FILE: "FILE",
  AUDIO: "AUDIO",
  SYSTEM: "SYSTEM",
} as const;

export type ChatMessageType =
  (typeof ChatMessageType)[keyof typeof ChatMessageType];

// ==========================================
// INTERFACES
// ==========================================
export interface User {
  id: number;
  username: string;
  avatarUrl: string;
}

export interface Conversation {
  id: number;
  type: ConversationType;

  // group
  name?: string;
  avatarUrl?: string;
  avatarColor?: string;

  // Last message cache
  lastMessageId?: number;
  lastMessagePreview?: string;
  lastMessageAt?: string; // ISO string

  createdBy?: number;
  createdAt: string;
  updatedAt: string;

  isDeleted: boolean;
  deletedAt?: string;

  // Relations
  conversationMembers?: ConversationMember[];
  lastMessage?: ChatMessage;
}

export interface ConversationMember {
  id: number;
  conversationId: number;
  userId: number;
  role: ChatMemberRole;
  lastReadAt: string;
  isMuted: boolean;
  joinedAt: string;
  leftAt?: string;

  user?: User;
}

export interface ChatMessage {
  id: number;
  conversationId: number;
  senderId: number;

  type: ChatMessageType;
  content?: string;

  // Media
  mediaUrl?: string;
  mediaMimeType?: string;
  mediaSize?: number;

  // Reply
  replyToId?: number;
  replyTo?: ChatMessage; // nếu cần load reply

  isDeleted: boolean;
  deletedAt?: string;
  editedAt?: string;

  createdAt: string;
  updatedAt: string;

  // Relations
  sender?: User;
  reactions?: ChatMessageReaction[];
  reads?: ChatMessageRead[];
}

export interface ChatMessageReaction {
  id: number;
  messageId: number;
  userId: number;
  emoji: string; // "❤️", "😂", "👍", ...
  createdAt: string;
  user?: User;
}

export interface ChatMessageRead {
  id: number;
  messageId: number;
  userId: number;
  readAt: string;
}

export interface SocketMessage {
  conversationId: number;
  content: string;
}

export interface ConversationUpdateData {
  conversationId: number;
  lastMessage?: ChatMessage;
  unreadCount: number;
}

export interface GetMessagesResponse {
  data: ChatMessage[];
  nextCursor: number | null;
}

export interface GetConversationsParams {
  search?: string;
  limit?: number;
  page?: number;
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
