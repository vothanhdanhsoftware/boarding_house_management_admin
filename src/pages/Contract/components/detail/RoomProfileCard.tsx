// src/pages/admin/contracts/components/RoomProfileCard.tsx
import React from "react";
import { Card, Typography, Carousel, Descriptions } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import { getFullUrl } from "../../../utils/helper";
import type { Room } from "../../../types/room";

const { Title, Text } = Typography;

interface RoomProfileCardProps {
  room: Room | undefined;
}

const RoomProfileCard: React.FC<RoomProfileCardProps> = ({ room }) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 overflow-hidden"
      cover={
        room?.images && room.images.length > 0 ? (
          <Carousel autoplay dots className="room-carousel h-48 bg-gray-900">
            {room.images.map((img) => (
              <div key={img.id} className="relative h-48">
                <img
                  src={getFullUrl(img.url)}
                  alt="Phòng trọ"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </Carousel>
        ) : (
          <div className="h-44 bg-gradient-to-br from-indigo-500 to-violet-500 flex flex-col items-center justify-center text-white gap-2">
            <HomeOutlined style={{ fontSize: 40 }} />
            <span className="font-black tracking-widest text-lg">PHÒNG {room?.roomCode}</span>
          </div>
        )
      }
    >
      <div className="p-4">
        <Title level={4} className="!mb-1 !font-extrabold text-[#0f2240]">
          Phòng {room?.roomCode}
        </Title>
        <Text type="secondary" className="text-sm block mb-4">
          Tầng {room?.floor} | Sức chứa: {room?.capacity} người
        </Text>

        <Descriptions column={1} size="small">
          <Descriptions.Item label="Diện tích">
            <Text strong>{room?.area ? `${room.area} m²` : "Chưa cập nhật"}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Giá phòng chuẩn">
            <Text strong className="text-indigo-600">{room?.price ? new Intl.NumberFormat('vi-VN').format(room.price) + " đ" : "0 đ"}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Mô tả">
            <Text className="text-xs text-gray-500 leading-relaxed">
              {room?.description || "Không có mô tả chi tiết."}
            </Text>
          </Descriptions.Item>
        </Descriptions>
      </div>
    </Card>
  );
};

export default RoomProfileCard;