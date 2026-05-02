import React from "react";
import {
  Modal,
  Descriptions,
  Tag,
  Typography,
  Divider,
  Space,
  Button,
} from "antd";
import {
  HomeOutlined,
  DollarOutlined,
  ExpandOutlined,
  TeamOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  CloseCircleOutlined,
  AppstoreOutlined,
  SafetyOutlined,
  UserOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { type Room, RoomStatus } from "../../../types/room";
import dayjs from "dayjs";
import { createStyles } from "antd-style";
import { formatDateTime } from "../../../utils/dataFormat";

const { Title, Text } = Typography;

const useStyles = createStyles(() => ({
  modal: {
    ".ant-modal-content": {
      padding: 0,
      borderRadius: "16px",
      overflow: "hidden",
    },
    ".ant-modal-header": {
      background: "#137fdeff",
      padding: "20px 24px",
      margin: 0,
    },
    ".ant-modal-title": {
      color: "#fff !important",
      fontSize: "20px",
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    ".ant-modal-close": {
      color: "#fff !important",
      top: "30px",
      right: "30px",
    },
    ".ant-modal-body": {
      padding: "24px",
    },
  },
  label: {
    fontWeight: 600,
    color: "#64748b",
  },
  value: {
    color: "#1e293b",
    fontWeight: 500,
  },
}));

interface RoomDetailModalProps {
  open: boolean;
  onCancel: () => void;
  room: Room | null;
}

const STATUS_MAP: Record<
  RoomStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  [RoomStatus.AVAILABLE]: {
    label: "Còn trống",
    color: "success",
    icon: <CheckCircleOutlined />,
  },
  [RoomStatus.OCCUPIED]: {
    label: "Đang thuê",
    color: "error",
    icon: <HomeOutlined />,
  },
  [RoomStatus.MAINTENANCE]: {
    label: "Bảo trì",
    color: "warning",
    icon: <SettingOutlined />,
  },
  [RoomStatus.INACTIVE]: {
    label: "Ngừng kinh doanh",
    color: "default",
    icon: <CloseCircleOutlined />,
  },
};

const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  open,
  onCancel,
  room,
}) => {
  const { styles } = useStyles();

  if (!room) return null;

  const statusInfo = STATUS_MAP[room.status];

  return (
    <Modal
      title={
        <>
          <HomeOutlined />
          <span>Chi tiết phòng: {room.roomCode}</span>
        </>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={700}
      centered
      className={styles.modal}
    >
      <div style={{ marginBottom: 24 }}>
        <Space align="center" style={{ marginBottom: 8 }}>
          <Title level={3} style={{ margin: 0 }}>
            {room.name}
          </Title>
          <Tag
            color={statusInfo.color}
            icon={statusInfo.icon}
            style={{ borderRadius: 6, padding: "2px 10px", fontSize: 14 }}
          >
            {statusInfo.label}
          </Tag>
        </Space>
      </div>

      <Divider orientation={"left" as never} style={{ margin: "16px 0" }}>
        <InfoCircleOutlined /> Thông tin cơ bản
      </Divider>

      <Descriptions column={1} bordered size="small">
        <Descriptions.Item
          label={
            <Space>
              <AppstoreOutlined /> <span className={styles.label}>Tầng</span>
            </Space>
          }
        >
          <span className={styles.value}>{room.floor}</span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <ExpandOutlined /> <span className={styles.label}>Diện tích</span>
            </Space>
          }
        >
          <span className={styles.value}>{room.area} m²</span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <TeamOutlined /> <span className={styles.label}>Sức chứa</span>
            </Space>
          }
        >
          <span className={styles.value}>{room.capacity} người</span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <DollarOutlined /> <span className={styles.label}>Giá thuê</span>
            </Space>
          }
        >
          <Text strong style={{ color: "#10b981" }}>
            {room.price.toLocaleString("vi-VN")} đ/tháng
          </Text>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <SafetyOutlined /> <span className={styles.label}>Tiền cọc</span>
            </Space>
          }
        >
          <Text strong style={{ color: "#f59e0b" }}>
            {room.deposit.toLocaleString("vi-VN")} đ
          </Text>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <CalendarOutlined />{" "}
              <span className={styles.label}>Ngày tạo</span>
            </Space>
          }
        >
          <span className={styles.value}>
            {room.createdAt ? formatDateTime(room.createdAt) : "N/A"}
          </span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <UserOutlined /> <span className={styles.label}>Người tạo</span>
            </Space>
          }
        >
          <span className={styles.value}>
            {room.creator?.username || "N/A"}
          </span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <UserOutlined />{" "}
              <span className={styles.label}>Người cập nhật</span>
            </Space>
          }
        >
          <span className={styles.value}>
            {room.updater?.username || "N/A"}
          </span>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <CalendarOutlined />{" "}
              <span className={styles.label}>Ngày cập nhật</span>
            </Space>
          }
        >
          <span className={styles.value}>
            {room.updatedAt
              ? dayjs(room.updatedAt).format("DD/MM/YYYY")
              : "N/A"}
          </span>
        </Descriptions.Item>
      </Descriptions>

      <Divider orientation={"left" as never} style={{ margin: "24px 0 16px" }}>
        <InfoCircleOutlined /> Mô tả chi tiết
      </Divider>

      <div
        style={{
          padding: "16px",
          background: "#f8fafc",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
        }}
      >
        <Text style={{ whiteSpace: "pre-wrap" }}>
          {room.description || "Không có mô tả cho phòng này."}
        </Text>
      </div>

      {/* FOOTER */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          paddingTop: "20px",
        }}
      >
        <Button
          icon={<CloseOutlined />}
          onClick={onCancel}
          style={{
            borderRadius: 8,
            paddingInline: 24,
            height: 38,
            fontWeight: 500,
          }}
        >
          Đóng
        </Button>
      </div>
    </Modal>
  );
};

export default RoomDetailModal;
