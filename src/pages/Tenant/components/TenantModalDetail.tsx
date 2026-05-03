import {
  Modal,
  Descriptions,
  Tag,
  Space,
  Avatar,
  Divider,
  Image,
  Row,
  Col,
  Typography,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  IdcardOutlined,
  CalendarOutlined,
  HomeOutlined,
  InfoCircleOutlined,
  PictureOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useImperativeHandle, useState, forwardRef } from "react";
import type { Tenant } from "../../../types/tenant";
import { formatDate } from "../../../utils/dataFormat";
import { createStyles } from "antd-style";

const { Text } = Typography;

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
      top: "24px",
      right: "24px",
    },
    ".ant-modal-body": {
      padding: "24px",
    },
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    marginBottom: "24px",
    padding: "16px",
    background: "#f8fafc",
    borderRadius: "12px",
    border: "1px solid #f1f5f9",
  },
  avatar: {
    width: "80px !important",
    height: "80px !important",
    lineHeight: "80px !important",
    fontSize: "32px !important",
    borderRadius: "16px !important",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  name: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#1e293b",
    margin: 0,
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#137fdeff",
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  imageCard: {
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #f1f5f9",
    background: "#fff",
    padding: "4px",
    transition: "transform 0.2s",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    },
  },
}));

export interface TenantModalDetailRef {
  handleOpen: (tenant: Tenant) => void;
}

export const TenantModalDetail = forwardRef<TenantModalDetailRef>((_, ref) => {
  const { styles } = useStyles();
  const [visible, setVisible] = useState(false);
  const [tenant, setTenant] = useState<Tenant | null>(null);

  useImperativeHandle(ref, () => ({
    handleOpen: (tenant: Tenant) => {
      setTenant(tenant);
      setVisible(true);
    },
  }));

  const handleClose = () => {
    setVisible(false);
    setTenant(null);
  };

  const getFullUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const apiUrl =
      import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
    const baseUrl = apiUrl.replace("/api/v1", "");
    return `${baseUrl}${url}`;
  };

  if (!tenant) return null;

  return (
    <Modal
      title={
        <>
          <InfoCircleOutlined />
          <span>Chi tiết khách thuê</span>
        </>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={800}
      className={styles.modal}
      centered
    >
      <div className={styles.header}>
        <Avatar
          src={tenant.avatarUrl ? getFullUrl(tenant.avatarUrl) : null}
          icon={<UserOutlined />}
          className={styles.avatar}
          shape="square"
        />
        <div>
          <h3 className={styles.name}>{tenant.fullName}</h3>
          <Space style={{ marginTop: "8px" }}>
            <Tag
              color={tenant.status === "ACTIVE" ? "success" : "error"}
              style={{ borderRadius: "6px", padding: "2px 10px" }}
            >
              {tenant.status === "ACTIVE"
                ? "ĐANG HOẠT ĐỘNG"
                : "NGỪNG HOẠT ĐỘNG"}
            </Tag>
            <Tag color="blue" style={{ borderRadius: "6px" }}>
              ID: {tenant.id}
            </Tag>
          </Space>
        </div>
      </div>

      <Descriptions column={2} bordered size="small">
        <Descriptions.Item
          label={
            <Space>
              <PhoneOutlined /> Số điện thoại
            </Space>
          }
        >
          <Text copyable>{tenant.phone}</Text>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <MailOutlined /> Email
            </Space>
          }
        >
          {tenant.email}
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <IdcardOutlined /> CMND/CCCD
            </Space>
          }
        >
          {tenant.idNumber}
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <CalendarOutlined /> Ngày sinh
            </Space>
          }
        >
          {tenant.dateOfBirth ? formatDate(tenant.dateOfBirth) : "N/A"}
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <UserOutlined /> Giới tính
            </Space>
          }
        >
          <Tag
            color={
              tenant.gender === "MALE"
                ? "blue"
                : tenant.gender === "FEMALE"
                  ? "magenta"
                  : "default"
            }
          >
            {tenant.gender === "MALE"
              ? "Nam"
              : tenant.gender === "FEMALE"
                ? "Nữ"
                : "Khác"}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <HomeOutlined /> Địa chỉ
            </Space>
          }
          span={2}
        >
          {tenant.address || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item
          label={
            <Space>
              <FileTextOutlined /> Ghi chú
            </Space>
          }
          span={2}
        >
          {tenant.note || "Không có ghi chú nào."}
        </Descriptions.Item>
      </Descriptions>

      {tenant.tenantImages && tenant.tenantImages.length > 0 && (
        <>
          <Divider style={{ marginTop: 32 }}>
            <span className={styles.sectionTitle}>
              <PictureOutlined /> Hình ảnh CCCD
            </span>
          </Divider>
          <Row gutter={[16, 16]}>
            {tenant.tenantImages.map((img) => (
              <Col span={12} key={img.id}>
                <div className={styles.imageCard}>
                  <Image
                    src={getFullUrl(img.url)}
                    alt="CCCD"
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                </div>
              </Col>
            ))}
          </Row>
        </>
      )}

      <div
        style={{
          marginTop: 24,
          fontSize: 12,
          color: "#94a3b8",
          textAlign: "right",
        }}
      >
        Ngày tham gia: {formatDate(tenant.createdAt)}
      </div>
    </Modal>
  );
});
