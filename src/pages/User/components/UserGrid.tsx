import { Card, Descriptions, Empty, Skeleton } from "antd";
import { UserActions, UserRoleTags, UserStatusTag, type UserListProps } from "./UserControls";

export function UserGrid({ users, loading, onView, onUpdateStatus }: UserListProps) {
  if (loading) return <Skeleton active />;
  if (!users.length) return <Empty description="Không tìm thấy người dùng" />;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 pb-4">
      {users.map((user) => (
        <Card
          key={user.id}
          size="small"
          title={<span title={user.username}>{user.username || "—"}</span>}
          extra={<UserStatusTag active={user.isActive} />}
        >
          <Descriptions
            size="small"
            column={1}
            items={[
              { key: "email", label: "Email", children: <span className="break-all">{user.email || "—"}</span> },
              { key: "phone", label: "Số điện thoại", children: user.phone || "—" },
              { key: "roles", label: "Vai trò", children: <UserRoleTags roles={user.userRoles} /> },
            ]}
          />
          <div className="mt-3 flex justify-end border-t border-slate-100 pt-2">
            <UserActions user={user} onView={onView} onUpdateStatus={onUpdateStatus} />
          </div>
        </Card>
      ))}
    </div>
  );
}
