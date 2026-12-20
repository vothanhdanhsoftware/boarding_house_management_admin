import { Button, Popconfirm, Space } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PauseOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import type { Service } from "../../../types/service";

interface ServiceActionHandlers {
  onView: (service: Service) => void;
  onEdit: (service: Service) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (id: number) => void;
}

export interface ServiceListProps extends ServiceActionHandlers {
  services: Service[];
  loading: boolean;
}

export function ServiceActions({
  service,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: ServiceActionHandlers & { service: Service }) {
  return (
    <Space size="small">
      <Button
        type="text"
        icon={<EyeOutlined />}
        title="Xem chi tiết"
        onClick={() => onView(service)}
      />
      <Button
        type="text"
        icon={<EditOutlined />}
        title="Chỉnh sửa"
        disabled={!service.isActive}
        onClick={() => onEdit(service)}
      />
      <Popconfirm
        title={
          service.isActive
            ? "Ngừng hoạt động dịch vụ này?"
            : "Kích hoạt lại dịch vụ này?"
        }
        onConfirm={() => onToggleStatus(service.id)}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Button
          type="text"
          icon={
            service.isActive ? <PauseOutlined /> : <PlayCircleOutlined />
          }
          title={service.isActive ? "Ngừng hoạt động" : "Hoạt động"}
        />
      </Popconfirm>
      <Popconfirm
        title="Xóa dịch vụ"
        description="Bạn có chắc chắn muốn xóa dịch vụ này không?"
        onConfirm={() => onDelete(service.id)}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <Button type="text" danger icon={<DeleteOutlined />} title="Xóa" />
      </Popconfirm>
    </Space>
  );
}
