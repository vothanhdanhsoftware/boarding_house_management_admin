import React from "react";
import type { Room } from "../../types/room";

interface RoomCardProps {
  room: Room;
  isSelected?: boolean;
  onSelect: (room: Room) => void;
}
export const RoomCard: React.FC<RoomCardProps> = ({
  room,
  isSelected,
  onSelect,
}) => {
  return (
    <div
      onClick={() => onSelect(room)}
      className={`p-6 border-2 rounded-2xl cursor-pointer transition-all hover:shadow-lg ${
        isSelected
          ? "border-blue-600 bg-blue-50 shadow-md"
          : "border-gray-200 hover:border-gray-400"
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-xl font-bold text-gray-800">{room.roomCode}</h4>
          <p className="text-gray-500">{room.floor}</p>
        </div>
        <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
          {room.status}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-3xl font-bold text-blue-600">
          {room.price.toLocaleString("vi-VN")}
          <span className="text-base font-normal text-gray-500"> ₫/tháng</span>
        </p>
      </div>

      <p className="text-sm text-gray-600 mt-3">
        Sức chứa: {room.capacity} người
      </p>
    </div>
  );
};
