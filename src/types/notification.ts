export type PlatformType = "IOS" | "ANDROID" | "WEB";

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  body: string;
  type: string;
  referenceId: number | null;
  imageUrl: string | null;
  isRead: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationListResponse {
  data: NotificationItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface BatchUpdateResponse {
  count: number;
}
