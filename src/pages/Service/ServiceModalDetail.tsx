// ServiceDetailModal.tsx
import { Modal, Descriptions, Tag, Button, Divider } from "antd";
import { CloseOutlined, AppstoreOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState } from "react";
import { serviceApi } from "../../api/service.api";
import type { Service } from "../../types/service";
import { ServiceType } from "../../types/service";

export type ServiceDetailModalRef = {
  handleView: (service: Service) => void;
};

interface ServiceDetailModalProps {
  modalRef: React.RefObject<ServiceDetailModalRef>;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  modalRef,
}) => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<Service | null>(null);
  const [loading, setLoading] = useState(false);

  useImperativeHandle(modalRef, () => ({
    handleView: async (service: Service) => {
      setVisible(true);
      setLoading(true);
      try {
        const response = await serviceApi.getServiceById(service.id);
        setData(response);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
  }));

  const handleClose = () => {
    setVisible(false);
    setData(null);
  };

  const getTypeColor = (type: ServiceType) => {
    if (type === ServiceType.ELECTRICITY) return "orange";
    if (type === ServiceType.WATER) return "cyan";
    return "blue";
  };

  return (
    <Modal
      open={visible}
      onCancel={handleClose}
      width={640}
      style={{ top: 40 }}
      loading={loading}
      styles={{
        header: { display: "none" },
        body: { padding: 0 },
        footer: { display: "none" },
      }}
      closable={false}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #1d3557 0%, #457b9d 100%)",
          padding: "20px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              background: "rgba(255,255,255,0.15)",
              borderRadius: 8,
              padding: "6px 8px",
              display: "flex",
            }}
          >
            <AppstoreOutlined style={{ color: "#fff", fontSize: 18 }} />
          </div>
          <div>
            <div
              style={{
                color: "rgba(255,255,255,0.65)",
                fontSize: 12,
                marginBottom: 2,
              }}
            >
              Xem chi tiết
            </div>
            <div style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>
              {data?.name ?? "Dịch vụ"}
            </div>
          </div>
        </div>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={handleClose}
          style={{ color: "rgba(255,255,255,0.8)" }}
        />
      </div>

      {/* BODY */}
      <div style={{ padding: "24px 28px" }}>
        <Descriptions
          bordered
          column={2}
          size="middle"
          labelStyle={{ fontWeight: 600, color: "#374151", width: 160 }}
        >
          <Descriptions.Item label="Tên dịch vụ" span={2}>
            {data?.name}
          </Descriptions.Item>
          <Descriptions.Item label="Loại dịch vụ" span={2}>
            {data?.type && (
              <Tag color={getTypeColor(data.type)}>{data.type}</Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Đơn vị tính" span={2}>
            <Tag>{data?.unit}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Đơn giá" span={2}>
            {data?.unitPrice != null &&
              new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(data.unitPrice)}
          </Descriptions.Item>
          <Descriptions.Item label="Trạng thái" span={2}>
            <Tag color={data?.isActive ? "success" : "error"}>
              {data?.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Mô tả" span={2}>
            {data?.description || (
              <span style={{ color: "#aaa" }}>Không có mô tả</span>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày tạo" span={2}>
            {data?.createdAt &&
              new Date(data.createdAt).toLocaleDateString("vi-VN")}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày cập nhật" span={2}>
            {data?.updatedAt &&
              new Date(data.updatedAt).toLocaleDateString("vi-VN")}
          </Descriptions.Item>
        </Descriptions>
      </div>

      {/* FOOTER */}
      <Divider style={{ margin: 0 }} />
      <div
        style={{
          padding: "14px 28px",
          display: "flex",
          justifyContent: "flex-end",
          background: "#fafafa",
        }}
      >
        <Button
          icon={<CloseOutlined />}
          onClick={handleClose}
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
