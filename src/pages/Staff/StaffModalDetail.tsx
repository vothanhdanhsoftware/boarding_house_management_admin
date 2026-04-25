import { Modal, Descriptions, Tag, Button, Divider } from "antd";
import { CloseOutlined, UserOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState } from "react";
import { staffApi } from "../../api/staff.api";
import type { Staff } from "../../types/staff";
import { StaffPositionLabel, StaffStatusLabel } from "../../types/staff";
import { StaffColorMap, StaffStatusColorMap } from "../../constants";
import { formatDate, formatDateTime } from "../../utils/dataFormat";

export type StaffDetailModalRef = {
  handleView: (staff: Staff) => void;
};

interface StaffDetailModalProps {
  modalRef: React.RefObject<StaffDetailModalRef>;
}

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({
  modalRef,
}) => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(false);

  useImperativeHandle(modalRef, () => ({
    handleView: async (staff: Staff) => {
      setVisible(true);
      setLoading(true);
      try {
        const response = await staffApi.getStaffById(staff.id);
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

  return (
    <Modal
      open={visible}
      onCancel={handleClose}
      width={720}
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
            <UserOutlined style={{ color: "#fff", fontSize: 18 }} />
          </div>
          <div>
            <div
              style={{
                color: "rgba(255,255,255,0.65)",
                fontSize: 16,
                marginBottom: 2,
              }}
            >
              Hồ sơ nhân viên
            </div>
            <div style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>
              {data?.fullName ?? "Nhân viên"}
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
          labelStyle={{ fontWeight: 600, color: "#374151", width: 140 }}
        >
          <Descriptions.Item label="Họ và tên" span={12}>
            {data?.fullName}
          </Descriptions.Item>
          <Descriptions.Item label="Số điện thoại" span={1}>
            {data?.phone || "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="CCCD/CMND" span={1}>
            {data?.idNumber || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày sinh" span={1}>
            {data?.dateOfBirth
              ? formatDate(data.dateOfBirth.toString())
              : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Giới tính" span={1}>
            {data?.gender || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Chức vụ" span={1}>
            <Tag color={StaffColorMap[data?.position || ""]}>
              {StaffPositionLabel[
                data?.position as keyof typeof StaffPositionLabel
              ] || data?.position}
            </Tag>
          </Descriptions.Item>

          <Descriptions.Item label="Trạng thái" span={2}>
            <Tag color={StaffStatusColorMap[data?.status]}>
              {StaffStatusLabel[
                data?.status as keyof typeof StaffStatusLabel
              ] || data?.status}
            </Tag>
          </Descriptions.Item>

          <Descriptions.Item label="Địa chỉ" span={2}>
            {data?.address || "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày vào làm" span={1}>
            {data?.startDate ? formatDate(data.startDate.toString()) : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày kết thúc" span={2}>
            {data?.endDate ? formatDate(data.endDate.toString()) : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ghi chú" span={2}>
            {data?.note || (
              <span style={{ color: "#aaa" }}>Không có ghi chú</span>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày tạo" span={1}>
            {data?.createdAt
              ? formatDateTime(data.createdAt.toString())
              : "N/A"}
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
