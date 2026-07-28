import type { BatchUpdateResponse, NotificationListResponse, UnreadCountResponse } from "../types/notification";
import { request } from "../utils/request";

export const notificationApi = {
  getNotifications: (
    params?: { page?: number; limit?: number; unreadOnly?: boolean }
  ): Promise<NotificationListResponse> =>
    request.get("/notification", { params }),

  getUnreadCount: (): Promise<UnreadCountResponse> =>
    request.get("/notification/unread-count"),

  markAsRead: (id: number): Promise<BatchUpdateResponse> =>
    request.patch(`/notification/${id}/read`),

  markAllAsRead: (): Promise<BatchUpdateResponse> =>
    request.patch("/notification/mark-all-read"),
};
