import { Modal, Descriptions, Tag, Button, Divider, Avatar } from "antd";
import { CloseOutlined, UserOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState } from "react";
import { userApi } from "../../api/user.api";
import type { User, UserRole } from "../../types/user";
import { ROLE_COLOR_MAP } from "../../constants";

export type UserDetailModalRef = {
  handleView: (user: User) => void;
};

interface UserDetailModalProps {
  modalRef: React.RefObject<UserDetailModalRef>;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  modalRef,
}) => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useImperativeHandle(modalRef, () => ({
    handleView: async (user: User) => {
      setVisible(true);
      setLoading(true);
      try {
        const response = await userApi.getUserById(user.id);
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
          padding: "24px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              background: "rgba(255,255,255,0.15)",
              borderRadius: "50%",
              padding: 4,
              display: "flex",
            }}
          >
            <Avatar
              size={64}
              icon={<UserOutlined />}
              style={{ border: "2px solid rgba(255,255,255,0.3)" }}
            />
          </div>
          <div>
            <div
              style={{
                color: "rgba(255,255,255,0.75)",
                fontSize: 14,
                marginBottom: 2,
              }}
            >
              Thông tin chi tiết
            </div>
            <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
              @{data?.username}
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
      <div style={{ padding: "32px 28px" }}>
        <Descriptions
          bordered
          column={2}
          size="middle"
          labelStyle={{ fontWeight: 600, color: "#374151", width: 160 }}
        >
          <Descriptions.Item label="Tên đăng nhập" span={2}>
            <strong>{data?.username}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Số điện thoại" span={2}>
            {data?.phone}
          </Descriptions.Item>
          <Descriptions.Item label="Email" span={2}>
            {data?.email}
          </Descriptions.Item>
          <Descriptions.Item label="Vai trò" span={2}>
            <div style={{ display: "flex", gap: 8 }}>
              {data?.userRoles?.map((ur: UserRole) => (
                <Tag key={ur.id} color={ROLE_COLOR_MAP[ur.role.name]}>
                  {ur.role.description?.label}
                </Tag>
              ))}
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="Trạng thái" span={2}>
            <Tag color={data?.isActive ? "success" : "error"}>
              {data?.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Ngày tạo" span={2}>
            {data?.createdAt &&
              new Date(data.createdAt).toLocaleDateString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
          </Descriptions.Item>
          <Descriptions.Item label="Cập nhật cuối" span={2}>
            {data?.updatedAt &&
              new Date(data.updatedAt).toLocaleDateString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
          </Descriptions.Item>
        </Descriptions>
      </div>

      {/* FOOTER */}
      <Divider style={{ margin: 0 }} />
      <div
        style={{
          padding: "16px 28px",
          display: "flex",
          justifyContent: "flex-end",
          background: "#fafafa",
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
        }}
      >
        <Button
          icon={<CloseOutlined />}
          onClick={handleClose}
          style={{
            borderRadius: 8,
            paddingInline: 24,
            height: 40,
            fontWeight: 500,
          }}
        >
          Đóng
        </Button>
      </div>
    </Modal>
  );
};
