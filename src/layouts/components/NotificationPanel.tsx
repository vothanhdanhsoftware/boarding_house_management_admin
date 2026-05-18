import { Popover, List, Empty, Button, Space, Tag, Avatar, Divider, Badge } from "antd";
import {
  BellOutlined,
  DeleteOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import { useState } from "react";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  avatar?: string;
  timestamp: string;
  read: boolean;
}

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: "Phòng mới được tạo",
      message: "Phòng 101 đã được thêm vào hệ thống",
      type: "success",
      timestamp: "5 phút trước",
      read: false,
    },
    {
      id: 2,
      title: "Hợp đồng cần ký",
      message: "Hợp đồng thuê với Nguyễn Văn A đang chờ ký",
      type: "warning",
      timestamp: "30 phút trước",
      read: false,
    },
    {
      id: 3,
      title: "Thanh toán hoàn tất",
      message: "Tiền thuê tháng 5 từ Trần Thị B đã được xác nhận",
      type: "success",
      timestamp: "2 giờ trước",
      read: true,
    },
    {
      id: 4,
      title: "Người dùng mới đăng ký",
      message: "Lê Văn C vừa đăng ký tài khoản người thuê",
      type: "info",
      timestamp: "5 giờ trước",
      read: true,
    },
    {
      id: 5,
      title: "Cảnh báo hệ thống",
      message: "Lưu lượng truy cập bất thường trong 1 giờ qua",
      type: "error",
      timestamp: "1 ngày trước",
      read: true,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getTagColor = (type: string) => {
    switch (type) {
      case "success":
        return "success";
      case "warning":
        return "warning";
      case "error":
        return "red";
      default:
        return "blue";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "success":
        return "Thành công";
      case "warning":
        return "Cảnh báo";
      case "error":
        return "Lỗi";
      default:
        return "Thông tin";
    }
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleDelete = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const content = (
    <div style={{ width: 380 }}>
      {/* Header */}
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
          <Button
            type="link"
            size="small"
            onClick={handleMarkAllAsRead}
            style={{ padding: 0 }}
          >
            Đánh dấu tất cả là đã đọc
          </Button>
        )}
      </div>

      <Divider style={{ margin: "8px 0" }} />

      {/* Notification List */}
      {notifications.length === 0 ? (
        <Empty description="Không có thông báo" style={{ padding: "40px 0" }} />
      ) : (
        <List
          dataSource={notifications}
          renderItem={(notification) => (
            <div
              key={notification.id}
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid #f0f0f0",
                backgroundColor: !notification.read ? "#fafafa" : "transparent",
                transition: "background-color 0.2s",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f5f5f5";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = !notification.read
                  ? "#fafafa"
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
                {/* Avatar */}
                <Avatar
                  size={40}
                  style={{
                    backgroundColor: "#4f7cff",
                    flexShrink: 0,
                  }}
                  icon={<BellOutlined />}
                />

                {/* Content */}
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
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: 14,
                        color: "#000",
                      }}
                    >
                      {notification.title}
                    </span>
                    {!notification.read && (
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
                    }}
                  >
                    {notification.message}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        color: "#999",
                      }}
                    >
                      {notification.timestamp}
                    </span>
                    <Tag color={getTagColor(notification.type)}>
                      {getTypeLabel(notification.type)}
                    </Tag>
                  </div>
                </div>

                {/* Actions */}
                <Space size={0} style={{ flexShrink: 0 }}>
                  {!notification.read && (
                    <Button
                      type="text"
                      size="small"
                      icon={<CheckOutlined style={{ color: "#4f7cff" }} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(notification.id);
                      }}
                      title="Đánh dấu đã đọc"
                    />
                  )}
                  <Button
                    type="text"
                    size="small"
                    icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(notification.id);
                    }}
                    title="Xóa"
                  />
                </Space>
              </div>
            </div>
          )}
          style={{ maxHeight: 400, overflowY: "auto" }}
        />
      )}

      <Divider style={{ margin: "8px 0" }} />

      {/* Footer */}
      <div style={{ padding: "12px 16px", textAlign: "center" }}>
        <Button type="link" style={{ width: "100%" }}>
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
      <Badge count={unreadCount} size="small">
        <Button
          type="text"
          icon={<BellOutlined style={{ fontSize: 22 }} />}
        />
      </Badge>
    </Popover>
  );
}
