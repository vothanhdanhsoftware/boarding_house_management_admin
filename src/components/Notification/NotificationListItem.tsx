import { memo } from "react";
import { Avatar, Button } from "antd";
import {
  BellOutlined,
  CheckOutlined,
  MessageOutlined,
  FileTextOutlined,
  WarningOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import type { NotificationItem } from "../../types/notification";
import { formatTimeSendNotification } from "../../utils/dataFormat";

// Map tĩnh, không phụ thuộc props/state -> khai báo 1 lần ở module scope
// thay vì tạo lại object mỗi lần render (như getTypeIcon/getTypeColor cũ)
const TYPE_ICON_MAP: Record<string, React.ReactNode> = {
  CHAT: <MessageOutlined />,
  CONTRACT: <FileTextOutlined />,
  INVOICE: <WarningOutlined />,
  SYSTEM: <InfoCircleOutlined />,
};

const TYPE_COLOR_MAP: Record<string, string> = {
  CHAT: "#4f7cff",
  CONTRACT: "#52c41a",
  INVOICE: "#faad14",
  SYSTEM: "#722ed1",
};

const getTypeIcon = (type: string) => TYPE_ICON_MAP[type] ?? <BellOutlined />;
const getTypeColor = (type: string) => TYPE_COLOR_MAP[type] ?? "#4f7cff";

const styles = {
  wrapperBase: {
    padding: "12px 16px",
    borderBottom: "1px solid #f0f0f0",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  } as React.CSSProperties,
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  } as React.CSSProperties,
  avatar: { flexShrink: 0 } as React.CSSProperties,
  content: { flex: 1, minWidth: 0 } as React.CSSProperties,
  titleRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  } as React.CSSProperties,
  title: {
    fontWeight: 600,
    fontSize: 14,
    color: "#000",
  } as React.CSSProperties,
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    backgroundColor: "#4f7cff",
    flexShrink: 0,
  } as React.CSSProperties,
  body: {
    fontSize: 13,
    color: "#666",
    margin: "4px 0",
    lineHeight: 1.4,
    wordBreak: "break-word",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  } as React.CSSProperties,
  footerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  } as React.CSSProperties,
  time: { fontSize: 12, color: "#999" } as React.CSSProperties,
  checkIcon: { color: "#4f7cff" } as React.CSSProperties,
  readBg: "transparent",
  unreadBg: "#f0f5ff",
  hoverBg: "#e6f0ff",
};

interface NotificationListItemProps {
  notification: NotificationItem;
  onItemClick: (notification: NotificationItem) => void;
  onMarkAsRead: (id: number) => void;
}

function NotificationListItemComponent({
  notification,
  onItemClick,
  onMarkAsRead,
}: NotificationListItemProps) {
  const wrapperStyle: React.CSSProperties = {
    ...styles.wrapperBase,
    backgroundColor: notification.isRead ? styles.readBg : styles.unreadBg,
  };

  return (
    <div
      style={wrapperStyle}
      onClick={() => onItemClick(notification)}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = styles.hoverBg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = notification.isRead
          ? styles.readBg
          : styles.unreadBg;
      }}
    >
      <div style={styles.row}>
        <Avatar
          size={40}
          style={{
            ...styles.avatar,
            backgroundColor: getTypeColor(notification.type),
          }}
          icon={getTypeIcon(notification.type)}
        />

        <div style={styles.content}>
          <div style={styles.titleRow}>
            <span style={styles.title}>{notification.title}</span>
            {!notification.isRead && <div style={styles.dot} />}
          </div>

          <p style={styles.body}>{notification.body}</p>

          <div style={styles.footerRow}>
            <span style={styles.time}>
              {formatTimeSendNotification(notification.createdAt)}
            </span>

            {!notification.isRead && (
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined style={styles.checkIcon} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead(notification.id);
                }}
                title="Đánh dấu đã đọc"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function areEqual(
  prev: NotificationListItemProps,
  next: NotificationListItemProps,
) {
  return (
    prev.notification.id === next.notification.id &&
    prev.notification.isRead === next.notification.isRead &&
    prev.notification.title === next.notification.title &&
    prev.notification.body === next.notification.body &&
    prev.notification.createdAt === next.notification.createdAt &&
    prev.onItemClick === next.onItemClick &&
    prev.onMarkAsRead === next.onMarkAsRead
  );
}

export const NotificationListItem = memo(
  NotificationListItemComponent,
  areEqual,
);
