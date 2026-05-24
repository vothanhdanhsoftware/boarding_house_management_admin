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
