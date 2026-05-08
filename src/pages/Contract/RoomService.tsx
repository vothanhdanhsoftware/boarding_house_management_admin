// src/components/contract/RoomSelectionStep.tsx
import React from "react";
import type { Room } from "../../types/room";
import type { Service } from "../../types/service";
import { RoomCard } from "../../components/common/RoomCard";

interface Props {
  rooms: Room[];
  services: Service[];
  selectedRoom: Room | null;
  selectedServices: Service[];
  onRoomSelect: (room: Room) => void;
  onServiceToggle: (service: Service) => void;
}

export const RoomService: React.FC<Props> = ({
  rooms,
  services,
  selectedRoom,
  selectedServices,
  onRoomSelect,
  onServiceToggle,
}) => {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">Bước 2: Chọn Phòng và Dịch Vụ</h2>

      <div>
        <h3 className="text-xl font-medium mb-4">Chọn Phòng</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              isSelected={selectedRoom?.id === room.id}
              onSelect={onRoomSelect}
            />
          ))}
        </div>
      </div>

      {selectedRoom && (
        <div>
          <h3 className="text-xl font-medium mb-4">Chọn Dịch Vụ</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((service) => {
              const isSelected = selectedServices.some(
                (s) => s.id === service.id,
              );
              return (
                <div
                  key={service.id}
                  onClick={() => onServiceToggle(service)}
                  className={`p-5 border rounded-2xl cursor-pointer transition-all ${
                    isSelected
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="mt-1 w-5 h-5 accent-green-600"
                    />
                    <div>
                      <p className="font-semibold text-lg">{service.name}</p>
                      <p className="text-gray-700">
                        {service.unitPrice.toLocaleString("vi-VN")} ₫ /{" "}
                        {service.unit}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
