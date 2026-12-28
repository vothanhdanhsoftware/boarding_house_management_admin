import React from "react";
import { Avatar, Card, Carousel, Flex, Tag, Typography, theme } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import type { Room } from "../../../../types/room";
import { formatCurrency, getFullUrl } from "../../../../utils/helper";

const { Text } = Typography;

interface RoomProfileCardProps {
  room: Room | undefined;
}

export const RoomProfileCard: React.FC<RoomProfileCardProps> = ({ room }) => {
  const { token } = theme.useToken();
  const hasImages = Boolean(room?.images && room.images.length > 0);

  const metrics = [
    {
      label: "Diện tích",
      value: room?.area ? `${room.area} m²` : "Chưa cập nhật",
    },
    {
      label: "Sức chứa",
      value: room?.capacity ? `${room.capacity} người` : "Chưa cập nhật",
    },
    {
      label: "Giá niêm yết",
      value: formatCurrency(room?.price ?? 0),
      accent: "text-emerald-600",
    },
    {
      label: "Cọc tiêu chuẩn",
      value: room?.deposit ? formatCurrency(room.deposit) : "Theo hợp đồng",
    },
  ];

  return (
    <Card
      title={
        <Flex align="center" gap={10} className="py-0.5">
          <Avatar
            shape="square"
            size={34}
            icon={<HomeOutlined />}
            style={{
              backgroundColor: token.colorPrimaryBg,
              color: token.colorPrimary,
            }}
          />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">
              {room?.roomCode ? `Phòng ${room.roomCode}` : "Thông tin phòng"}
            </div>
            <Text type="secondary" className="text-xs font-normal">
              {room?.name || "Chi tiết phòng cho thuê"}
            </Text>
          </div>
        </Flex>
      }
      extra={
        room?.floor !== undefined ? (
          <Tag color="cyan" className="!m-0">
            Tầng {room.floor}
          </Tag>
        ) : null
      }
    >
      {hasImages && (
        <div className="mb-3.5 overflow-hidden rounded-xl border border-slate-200">
          <Carousel autoplay dots className="room-carousel h-40 bg-slate-900">
            {room!.images!.map((img) => (
              <div key={img.id} className="relative h-40">
                <img
                  src={getFullUrl(img.url)}
                  alt={`Phòng ${room?.roomCode}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </Carousel>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {metrics.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
          >
            <div className="text-[11px] font-medium text-slate-400">
              {item.label}
            </div>
            <div
              className={`mt-0.5 truncate text-sm font-semibold tabular-nums ${
                item.accent || "text-slate-800"
              }`}
              title={item.value}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {room?.description && (
        <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-slate-400">Mô tả</div>
          <div className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {room.description}
          </div>
        </div>
      )}
    </Card>
  );
};
