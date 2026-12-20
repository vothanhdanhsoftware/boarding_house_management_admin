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
  InfoCircleOutlined,
  TagOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { createStyles } from "antd-style";
import type { Service } from "../../../types/service";
import { formatCurrency } from "../../../utils/helper";
import { SERVICE_TYPE_CONFIG, SERVICE_UNIT_CONFIG } from "../constants";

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

interface ServiceDetailModalProps {
  open: boolean;
  onCancel: () => void;
  service: Service | null;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  open,
  onCancel,
  service,
}) => {
  const { styles } = useStyles();

  if (!service) return null;

  const typeInfo = SERVICE_TYPE_CONFIG[service.type];
  const unitLabel = SERVICE_UNIT_CONFIG[service.unit]?.label || service.unit;

  return (
    <Modal
      title={
        <>
          <AppstoreOutlined />
          <span>Chi tiết dịch vụ: {service.name}</span>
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
            {service.name}
          </Title>
          <Tag
            color={service.isActive ? "success" : "error"}
            style={{ borderRadius: 6, padding: "2px 10px", fontSize: 14 }}
          >
            {service.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
          </Tag>
        </Space>
      </div>

      <Divider titlePlacement="left" style={{ margin: "0 0 16px" }}>
        <InfoCircleOutlined /> Thông tin dịch vụ
      </Divider>

      <Descriptions column={1} bordered size="small">
        <Descriptions.Item
          label={
            <Space>
              <TagOutlined />{" "}
              <span className={styles.label}>Loại dịch vụ</span>
            </Space>
          }
        >
          <Tag color={typeInfo?.color || "blue"}>
            {typeInfo?.label || service.type}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <AppstoreOutlined />{" "}
              <span className={styles.label}>Đơn vị tính</span>
            </Space>
          }
        >
          <Tag>{unitLabel}</Tag>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <DollarOutlined /> <span className={styles.label}>Đơn giá</span>
            </Space>
          }
        >
          <Text strong style={{ color: "#10b981" }}>
            {formatCurrency(Number(service.unitPrice || 0))} / {unitLabel}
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
            {service.createdAt
              ? dayjs(service.createdAt).format("DD/MM/YYYY HH:mm:ss")
              : "N/A"}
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
            {service.updatedAt
              ? dayjs(service.updatedAt).format("DD/MM/YYYY HH:mm:ss")
              : "N/A"}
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
          {service.description || "Không có mô tả cho dịch vụ này."}
        </Text>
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
