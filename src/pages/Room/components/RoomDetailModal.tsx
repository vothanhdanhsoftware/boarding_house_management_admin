import React from "react";
import {
  Button,
  Descriptions,
  Divider,
  Modal,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  AppstoreOutlined,
  CalendarOutlined,
  CloseOutlined,
  DollarOutlined,
  ExpandOutlined,
  HomeOutlined,
  InfoCircleOutlined,
  SafetyOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { createStyles } from "antd-style";
import type { Room } from "../../../types/room";
import { formatDateTime } from "../../../utils/dataFormat";
import { ImageUpload } from "../../../components/Upload/ImageUpload";
import { formatCurrency } from "../../../utils/helper";
import { ROOM_STATUS_CONFIG } from "../constants";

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
  onRefresh?: () => void;
}

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  open,
  onCancel,
  room,
  onRefresh,
}) => {
  const { styles } = useStyles();

  if (!room) return null;

  const statusInfo = ROOM_STATUS_CONFIG[room.status];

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
      width={800}
      centered
      className={styles.modal}
    >
      <div style={{ marginBottom: 24 }}>
        <Space align="center" style={{ marginBottom: 8 }}>
          <Title level={3} style={{ margin: 0 }}>
            {room.name}
          </Title>
          <Tag
            color={statusInfo.tagColor}
            icon={statusInfo.icon}
            style={{ borderRadius: 6, padding: "2px 10px", fontSize: 14 }}
          >
            {statusInfo.detailLabel}
          </Tag>
        </Space>
      </div>

      <div>
        <Divider titlePlacement="left" style={{ margin: "0 0 16px" }}>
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
                <ExpandOutlined />{" "}
                <span className={styles.label}>Diện tích</span>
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
                <DollarOutlined />{" "}
                <span className={styles.label}>Giá thuê</span>
              </Space>
            }
          >
            <Text strong style={{ color: "#10b981" }}>
              {formatCurrency(room.price)} /tháng
            </Text>
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <Space>
                <SafetyOutlined />{" "}
                <span className={styles.label}>Tiền cọc</span>
              </Space>
            }
          >
            <Text strong style={{ color: "#f59e0b" }}>
              {formatCurrency(room.deposit)} /tháng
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
                <CalendarOutlined />{" "}
                <span className={styles.label}>Cập nhật</span>
              </Space>
            }
          >
            <span className={styles.value}>
              {room.updatedAt
                ? dayjs(room.updatedAt).format("DD/MM/YYYY HH:mm:ss")
                : "N/A"}
            </span>
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <Space>
                <UserOutlined /> <span className={styles.label}>Người sửa</span>
              </Space>
            }
          >
            <span className={styles.value}>
              {room.updater?.username || "N/A"}
            </span>
          </Descriptions.Item>
        </Descriptions>

        <Divider titlePlacement="left" style={{ margin: "24px 0 16px" }}>
          <InfoCircleOutlined /> Mô tả chi tiết
        </Divider>
        <div
          style={{
            padding: "16px",
            background: "#f8fafc",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            minHeight: "80px",
          }}
        >
          <Text style={{ whiteSpace: "pre-wrap" }}>
            {room.description || "Không có mô tả cho phòng này."}
          </Text>
        </div>

        <div style={{ marginTop: 24 }}>
          <ImageUpload
            images={room.images}
            title="Hình ảnh phòng"
            editable={false}
            onRefresh={onRefresh}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          paddingTop: "20px",
        }}
      >
        <Button icon={<CloseOutlined />} onClick={onCancel}>
          Đóng
        </Button>
      </div>
    </Modal>
  );
};

export default RoomDetailModal;
