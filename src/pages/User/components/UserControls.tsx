import { DeleteOutlined, EditOutlined, EyeOutlined, PauseOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { Button, Space, Tag } from "antd";
import { RoleColorMap } from "../../../constants";
import type { User, UserRole } from "../../../types/user";

interface UserActionProps {
  onView: (user: User) => void;
  onUpdateStatus: (id: number, isActive: boolean) => void;
}

export interface UserListProps extends UserActionProps {
  users: User[];
  loading: boolean;
}

export function UserRoleTags({ roles }: { roles?: UserRole[] }) {
  if (!roles?.length) return <>—</>;
  return (
    <Space size="small" wrap>
      {roles.map(({ id, role }) => (
        <Tag key={id} color={RoleColorMap[role.name]}>
          {role.description?.label || role.name}
        </Tag>
      ))}
    </Space>
  );
}

export function UserStatusTag({ active }: { active: boolean }) {
  return <Tag color={active ? "success" : "error"}>{active ? "Đang hoạt động" : "Ngừng hoạt động"}</Tag>;
}

export function UserActions({ user, onView, onUpdateStatus }: UserActionProps & { user: User }) {
  return (
    <Space size="small" wrap>
      <Button type="text" title="Xem chi tiết" icon={<EyeOutlined />} onClick={() => onView(user)} />
      <Button type="text" title="Chỉnh sửa" icon={<EditOutlined />} disabled />
      <Button
        type="text"
        title={user.isActive ? "Ngừng hoạt động" : "Kích hoạt"}
        icon={user.isActive ? <PauseOutlined /> : <PlayCircleOutlined />}
        onClick={() => onUpdateStatus(user.id, !user.isActive)}
      />
      <Button type="text" title="Xóa" icon={<DeleteOutlined />} disabled />
    </Space>
  );
}
