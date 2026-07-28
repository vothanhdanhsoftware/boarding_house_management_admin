import { useCallback, useEffect, useMemo, useRef } from "react";
import { Popover, Empty, Button, Badge, Spin, Divider } from "antd";
import { BellOutlined } from "@ant-design/icons";
import { useNotificationStore } from "../../stores/notification.store";
import { getSocket } from "../../utils/socket";
import type { NotificationItem } from "../../types/notification";
import { useNavigate } from "react-router-dom";
import { NotificationListItem } from "./NotificationListItem";

// Style tĩnh -> ra ngoài component, không tạo lại mỗi render
const styles = {
  popoverInner: { width: 400 },
  header: {
    padding: "12px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  } as React.CSSProperties,
  title: { margin: 0, fontSize: 16, fontWeight: 600 } as React.CSSProperties,
  divider: { margin: "8px 0" },
  loadingWrap: {
    textAlign: "center",
    padding: "40px 0",
  } as React.CSSProperties,
  emptyWrap: { padding: "40px 0" },
  listWrap: { maxHeight: 400, overflowY: "auto" } as React.CSSProperties,
  footer: { padding: "12px 16px", textAlign: "center" } as React.CSSProperties,
  footerBtn: { width: "100%" },
  bellIcon: { fontSize: 22 },
};

export default function NotificationPanel() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
  } = useNotificationStore();

  const hasFetched = useRef(false);

  // Fetch initial data
  useEffect(() => {
    if (!hasFetched.current) {
      fetchNotifications();
      fetchUnreadCount();
      hasFetched.current = true;
    }
  }, [fetchNotifications, fetchUnreadCount]);

  // Listen for realtime notifications via socket
  useEffect(() => {
    const socket = getSocket();

    const handleNewNotification = (notification: NotificationItem) => {
      addNotification(notification);
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [addNotification]);

  const handleMarkAsRead = useCallback(
    (id: number) => {
      markAsRead(id);
    },
    [markAsRead],
  );

  const handleNotificationClick = useCallback(
    (notification: NotificationItem) => {
      if (!notification.isRead) {
        markAsRead(notification.id);
      }
      if (notification.type === "CHAT" && notification.referenceId) {
        navigate(`/admin/chat?conversationId=${notification.referenceId}`);
      }
    },
    [markAsRead, navigate],
  );

  const handleViewAll = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Danh sách item chỉ tính lại khi notifications/handlers đổi, không phải
  // mỗi lần Popover mở/đóng hay các state khác của panel thay đổi.
  const listContent = useMemo(() => {
    if (loading) {
      return (
        <div style={styles.loadingWrap}>
          <Spin />
        </div>
      );
    }

    if (notifications.length === 0) {
      return (
        <Empty description="Không có thông báo" style={styles.emptyWrap} />
      );
    }

    return (
      <div style={styles.listWrap}>
        {notifications.map((notification) => (
          <NotificationListItem
            key={notification.id}
            notification={notification}
            onItemClick={handleNotificationClick}
            onMarkAsRead={handleMarkAsRead}
          />
        ))}
      </div>
    );
  }, [loading, notifications, handleNotificationClick, handleMarkAsRead]);

  const content = useMemo(
    () => (
      <div style={styles.popoverInner}>
        <div style={styles.header}>
          <h3 style={styles.title}>Thông báo</h3>
          {unreadCount > 0 && (
            <Button type="link" size="small" onClick={markAllAsRead}>
              Đánh dấu tất cả là đã đọc
            </Button>
          )}
        </div>

        <Divider style={styles.divider} />

        {listContent}

        <Divider style={styles.divider} />

        <div style={styles.footer}>
          <Button type="link" style={styles.footerBtn} onClick={handleViewAll}>
            Xem tất cả thông báo
          </Button>
        </div>
      </div>
    ),
    [unreadCount, markAllAsRead, listContent, handleViewAll],
  );

  return (
    <Popover
      content={content}
      placement="bottomRight"
      trigger="click"
      overlayStyle={{ borderRadius: 8 }}
    >
      <Badge count={unreadCount} size="small" offset={[2, -2]}>
        <Button type="text" icon={<BellOutlined style={styles.bellIcon} />} />
      </Badge>
    </Popover>
  );
}
