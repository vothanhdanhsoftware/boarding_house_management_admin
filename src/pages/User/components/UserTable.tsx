import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useIsMobile } from "../../../hooks/useIsMobile";
import type { User, UserRole } from "../../../types/user";
import { UserActions, UserRoleTags, UserStatusTag, type UserListProps } from "./UserControls";

interface UserTableProps extends UserListProps {
  currentPage: number;
  pageSize: number;
  total: number;
}

export function UserTable({
  users,
  loading,
  currentPage,
  pageSize,
  total,
  onView,
  onUpdateStatus,
}: UserTableProps) {
  const isMobile = useIsMobile();
  const columns: ColumnsType<User> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: isMobile ? undefined : "left",
      render: (_, __, index) => total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Tên người dùng",
      dataIndex: "username",
      key: "username",
      fixed: isMobile ? undefined : "left",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Vai trò",
      dataIndex: "userRoles",
      key: "userRoles",
      render: (roles: UserRole[]) => <UserRoleTags roles={roles} />,
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => <UserStatusTag active={isActive} />,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date: string) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: isMobile ? undefined : "right",
      render: (_, record: User) => (
        <UserActions user={record} onView={onView} onUpdateStatus={onUpdateStatus} />
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={users}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
}
