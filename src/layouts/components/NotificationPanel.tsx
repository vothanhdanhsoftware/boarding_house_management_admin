import { useEffect, useRef } from "react";
import {
  Popover,
  Empty,
  Button,
  Avatar,
  Divider,
  Badge,
  Spin,
} from "antd";
import {
  BellOutlined,
  CheckOutlined,
  MessageOutlined,
  FileTextOutlined,
  WarningOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { useNotificationStore } from "../../stores/notification.store";
import { getSocket } from "../../utils/socket";
import type { NotificationItem } from "../../types/notification";
import { useNavigate } from "react-router-dom";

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
      console.log("🔔 Realtime notification received:", notification);
      addNotification(notification);
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [addNotification]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "CHAT":
        return <MessageOutlined />;
      case "CONTRACT":
        return <FileTextOutlined />;
      case "INVOICE":
        return <WarningOutlined />;
      case "SYSTEM":
        return <InfoCircleOutlined />;
      default:
        return <BellOutlined />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "CHAT":
        return "#4f7cff";
      case "CONTRACT":
        return "#52c41a";
      case "INVOICE":
        return "#faad14";
      case "SYSTEM":
        return "#722ed1";
      default:
        return "#4f7cff";
    }
  };

  const formatTime = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.type === "CHAT" && notification.referenceId) {
      navigate(`/admin/chat?conversationId=${notification.referenceId}`);
    }
  };

  const renderNotificationItem = (notification: NotificationItem) => (
    <div
      key={notification.id}
      style={{
        padding: "12px 16px",
        borderBottom: "1px solid #f0f0f0",
        backgroundColor: !notification.isRead ? "#f0f5ff" : "transparent",
        cursor: "pointer",
      }}
      onClick={() => handleNotificationClick(notification)}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "#e6f0ff";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = !notification.isRead
          ? "#f0f5ff"
          : "transparent";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <Avatar
          size={40}
          style={{
            backgroundColor: getTypeColor(notification.type),
            flexShrink: 0,
          }}
          icon={getTypeIcon(notification.type)}
        />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 4,
              gap: 8,
            }}
          >
            <span style={{ fontWeight: 600, fontSize: 14, color: "#000" }}>
              {notification.title}
            </span>
            {!notification.isRead && (
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#4f7cff",
                  flexShrink: 0,
                }}
              />
            )}
          </div>

          <p
            style={{
              fontSize: 13,
              color: "#666",
              margin: "4px 0",
              lineHeight: 1.4,
              wordBreak: "break-word",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {notification.body}
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <span style={{ fontSize: 12, color: "#999" }}>
              {formatTime(notification.createdAt)}
            </span>

            {!notification.isRead && (
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined style={{ color: "#4f7cff" }} />}
                onClick={(e) => {
                  e.stopPropagation();
                  markAsRead(notification.id);
                }}
                title="Đánh dấu đã đọc"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const content = (
    <div style={{ width: 400 }}>
      <div
        style={{
          padding: "12px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
          Thông báo
        </h3>
        {unreadCount > 0 && (
          <Button type="link" size="small" onClick={markAllAsRead}>
            Đánh dấu tất cả là đã đọc
          </Button>
        )}
      </div>

      <Divider style={{ margin: "8px 0" }} />

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin />
        </div>
      ) : notifications.length === 0 ? (
        <Empty description="Không có thông báo" style={{ padding: "40px 0" }} />
      ) : (
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          {notifications.map((notification) => renderNotificationItem(notification))}
        </div>
      )}

      <Divider style={{ margin: "8px 0" }} />

      <div style={{ padding: "12px 16px", textAlign: "center" }}>
        <Button type="link" style={{ width: "100%" }} onClick={() => fetchNotifications()}>
          Xem tất cả thông báo
        </Button>
      </div>
    </div>
  );

  return (
    <Popover
      content={content}
      placement="bottomRight"
      trigger="click"
      overlayStyle={{ borderRadius: 8 }}
    >
      <Badge count={unreadCount} size="small" offset={[2, -2]}>
        <Button
          type="text"
          icon={<BellOutlined style={{ fontSize: 22 }} />}
        />
      </Badge>
    </Popover>
  );
}

