import { DeleteOutlined, EditOutlined, EyeOutlined, PauseOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Space, Tag } from "antd";
import { StaffColorMap, StaffStatusColorMap } from "../../../constants";
import { type Staff, type StaffPosition, StaffPositionLabel, StaffStatus, StaffStatusLabel } from "../../../types/staff";

interface StaffActionProps {
  onView: (staff: Staff) => void;
  onEdit: (staff: Staff) => void;
  onUpdateStatus: (id: number, status: StaffStatus) => void;
}

export interface StaffListProps extends StaffActionProps {
  staffs: Staff[];
  loading: boolean;
}

export function StaffStatusTag({ status }: { status: string }) {
  return <Tag color={StaffStatusColorMap[status]}>{StaffStatusLabel[status as StaffStatus] || status}</Tag>;
}

export function StaffPositionTag({ position }: { position: string }) {
  return <Tag color={StaffColorMap[position]}>{StaffPositionLabel[position as StaffPosition] || position}</Tag>;
}

export function StaffActions({ staff, onView, onEdit, onUpdateStatus }: StaffActionProps & { staff: Staff }) {
  const active = staff.status === StaffStatus.ACTIVE;
  const canChangeStatus = active || staff.status === StaffStatus.INACTIVE;
  return (
    <Space size="small" wrap>
      <Button type="text" title="Xem chi tiết" icon={<EyeOutlined />} onClick={() => onView(staff)} />
      <Button type="text" title="Chỉnh sửa" icon={<EditOutlined />} disabled={!staff.status} onClick={() => onEdit(staff)} />
      {canChangeStatus && (
        <>
          <Popconfirm
            title={active ? "Bạn có chắc chắn muốn ngừng hoạt động nhân viên này?" : "Bạn có chắc chắn muốn kích hoạt lại nhân viên này?"}
            onConfirm={() => onUpdateStatus(staff.id, active ? StaffStatus.INACTIVE : StaffStatus.ACTIVE)}
            okText="Có"
            cancelText="Không"
          >
            <Button type="text" title={active ? "Ngừng hoạt động" : "Hoạt động"} icon={active ? <PauseOutlined /> : <PlayCircleOutlined />} />
          </Popconfirm>
          <Popconfirm
            title="Bạn có chắc chắn muốn cho nhân viên này nghỉ việc?"
            onConfirm={() => onUpdateStatus(staff.id, StaffStatus.RESIGNED)}
            okText="Có"
            cancelText="Không"
          >
            <Button type="text" title="Nghỉ việc" icon={<PauseOutlined />} />
          </Popconfirm>
        </>
      )}
      {staff.status === StaffStatus.RESIGNED && (
        <Button type="text" title="Đã nghỉ việc" icon={<PauseOutlined />} disabled />
      )}
      <Popconfirm
        title="Bạn có chắc chắn muốn xóa nhân viên này?"
        onConfirm={() => onUpdateStatus(staff.id, StaffStatus.INACTIVE)}
        okText="Xóa"
        cancelText="Hủy"
      >
        <Button type="text" title="Xóa" danger icon={<DeleteOutlined />} />
      </Popconfirm>
    </Space>
  );
}
