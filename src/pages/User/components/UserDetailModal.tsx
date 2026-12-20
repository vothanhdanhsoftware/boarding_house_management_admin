import { Modal, Descriptions, Button, Space, Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState } from "react";
import { userApi } from "../../../api/user.api";
import type { User } from "../../../types/user";
import { UserRoleTags, UserStatusTag } from "./UserControls";

export type UserDetailModalRef = {
  handleView: (user: User) => void;
};

interface UserDetailModalProps {
  modalRef: React.RefObject<UserDetailModalRef | null>;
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
      loading={loading}
      title={
        <Space>
          <Avatar icon={<UserOutlined />} />
          Thông tin chi tiết{data?.username && ` · @${data.username}`}
        </Space>
      }
      footer={<Button onClick={handleClose}>Đóng</Button>}
    >
      <Descriptions bordered column={2} size="middle">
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
          <UserRoleTags roles={data?.userRoles} />
        </Descriptions.Item>
        <Descriptions.Item label="Trạng thái" span={2}>
          {data && <UserStatusTag active={data.isActive} />}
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
    </Modal>
  );
};
