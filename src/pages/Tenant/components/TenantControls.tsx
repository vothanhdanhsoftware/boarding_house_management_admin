import { DeleteOutlined, EditOutlined, EyeOutlined, PauseOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Space, Tag } from "antd";
import { type Tenant, TenantStatus, TenantStatusLabel } from "../../../types/tenant";

interface TenantActionProps {
  onView: (tenant: Tenant) => void;
  onEdit: (tenant: Tenant) => void;
  onDelete: (id: number) => void;
  onUpdateStatus: (id: number, status: TenantStatus) => void;
}

export interface TenantListProps extends TenantActionProps {
  tenants: Tenant[];
  loading: boolean;
}

export function TenantStatusTag({ status }: { status: TenantStatus }) {
  const active = status === TenantStatus.ACTIVE;
  return <Tag color={active ? "success" : "error"}>{TenantStatusLabel[status]}</Tag>;
}

export function TenantActions({
  tenant,
  onView,
  onEdit,
  onDelete,
  onUpdateStatus,
}: TenantActionProps & { tenant: Tenant }) {
  const active = tenant.status === TenantStatus.ACTIVE;

  return (
    <Space size="small">
      <Button type="text" title="Xem chi tiết" icon={<EyeOutlined />} onClick={() => onView(tenant)} />
      <Button type="text" title="Chỉnh sửa" icon={<EditOutlined />} onClick={() => onEdit(tenant)} />
      <Popconfirm
        title="Xác nhận thay đổi trạng thái?"
        okText="Xác nhận"
        cancelText="Hủy"
        onConfirm={() => onUpdateStatus(tenant.id, tenant.status)}
      >
        <Button
          type="text"
          title={active ? "Ngừng hoạt động" : "Kích hoạt"}
          icon={active ? <PauseOutlined /> : <PlayCircleOutlined />}
        />
      </Popconfirm>
      <Popconfirm
        title="Bạn có chắc chắn muốn xóa khách thuê này?"
        description="Hành động này không thể hoàn tác."
        onConfirm={() => onDelete(tenant.id)}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <Button type="text" danger title="Xóa" icon={<DeleteOutlined />} />
      </Popconfirm>
    </Space>
  );
}
