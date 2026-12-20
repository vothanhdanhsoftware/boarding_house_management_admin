import { Card, Empty, Skeleton, Tag } from "antd";
import { formatCurrency } from "../../../utils/helper";
import { RoomActions, RoomStatusSelect, type RoomListProps } from "./RoomControls";

export function RoomGrid({ rooms, loading, onUpdateStatus, ...actions }: RoomListProps) {
  if (loading) return <Skeleton active />;
  if (!rooms.length) return <Empty description="Không tìm thấy phòng" />;

  return (
    <div className="grid gap-4 pb-4 grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))]">
      {rooms.map((room) => (
        <Card key={room.id} size="small" title={room.roomCode} extra={<Tag color="cyan">Tầng {room.floor}</Tag>}>
          <div className="font-semibold truncate" title={room.name}>{room.name}</div>
          <div className="mt-2 text-lg font-semibold text-emerald-600">
            {formatCurrency(room.price)}<span className="text-sm font-normal text-slate-500"> / tháng</span>
          </div>
          <div className="mt-1 text-slate-600">{room.area} m² · {room.capacity} người</div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 pt-2">
            <RoomStatusSelect room={room} onUpdateStatus={onUpdateStatus} />
            <RoomActions room={room} {...actions} />
          </div>
        </Card>
      ))}
    </div>
  );
}
