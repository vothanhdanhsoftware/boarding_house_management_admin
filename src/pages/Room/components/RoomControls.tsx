import { useState } from "react";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Select, Space, Tag } from "antd";
import { type Room, RoomStatus } from "../../../types/room";
import { ROOM_STATUS_CONFIG } from "../constants";

interface RoomActionProps {
  onView: (room: Room) => void;
  onEdit: (room: Room) => void;
  onDelete: (id: number) => void;
}

interface RoomStatusProps {
  onUpdateStatus: (id: number, status: RoomStatus) => void;
}

export interface RoomListProps extends RoomActionProps, RoomStatusProps {
  rooms: Room[];
  loading: boolean;
}

export function RoomActions({ room, onView, onEdit, onDelete }: RoomActionProps & { room: Room }) {
  return (
    <Space size="small">
      <Button type="text" icon={<EyeOutlined />} title="Xem chi tiết" onClick={() => onView(room)} />
      <Button type="text" icon={<EditOutlined />} title="Chỉnh sửa" onClick={() => onEdit(room)} />
      <Popconfirm
        title="Bạn có chắc chắn muốn xóa phòng này?"
        onConfirm={() => onDelete(room.id)}
        okText="Xóa"
        cancelText="Hủy"
      >
        <Button type="text" icon={<DeleteOutlined />} title="Xóa" />
      </Popconfirm>
    </Space>
  );
}

export function RoomStatusSelect({ room, onUpdateStatus }: RoomStatusProps & { room: Room }) {
  const [pending, setPending] = useState<RoomStatus | null>(null);
  return (
    <Popconfirm
      title="Xác nhận thay đổi trạng thái"
      description={pending && `Chuyển sang "${ROOM_STATUS_CONFIG[pending].label}"?`}
      open={pending !== null}
      onConfirm={() => {
        if (pending) onUpdateStatus(room.id, pending);
        setPending(null);
      }}
      onCancel={() => setPending(null)}
      okText="Xác nhận"
      cancelText="Hủy"
    >
      <span>
        <Select<RoomStatus>
          aria-label={`Trạng thái phòng ${room.roomCode}`}
          value={room.status}
          style={{ minWidth: 140 }}
          variant="borderless"
          onChange={setPending}
          options={Object.values(RoomStatus).map((value) => ({
            value,
            label: <Tag color={ROOM_STATUS_CONFIG[value].color}>{ROOM_STATUS_CONFIG[value].label}</Tag>,
          }))}
        />
      </span>
    </Popconfirm>
  );
}
