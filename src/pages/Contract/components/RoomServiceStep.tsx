// src/pages/Contract/RoomServiceStep.tsx
import React, { useState } from "react";
import {
  Button,
  Tag,
  Checkbox,
  InputNumber,
  DatePicker,
  Select,
  Form,
} from "antd";
import {
  HomeOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
  ThunderboltOutlined,
  DropboxOutlined,
  WifiOutlined,
  CarOutlined,
  ClearOutlined,
  AppstoreOutlined,
  DownOutlined,
  CloseOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { RoomStatus, type Room } from "../../../types/room";
import type { Service } from "../../../types/service";
import type { FormInstance } from "antd";
import { ServiceType } from "../../../types/service";
import { formatCurrency } from "../../../utils/helper";

interface Props {
  rooms: Room[];
  services: Service[];
  selectedRoom: Room | null;
  selectedServices: Service[];
  onRoomSelect: (id: number) => void;
  onServiceToggle: (id: number) => void;
  form: FormInstance;
  onNext: () => void;
  onBack: () => void;
  isFirstStep?: boolean;
}

// Map service type → icon + màu
const SERVICE_TYPE_META: Record<
  string,
  { icon: React.ReactNode; color: string; bg: string; border: string }
> = {
  [ServiceType.ELECTRICITY]: {
    icon: <ThunderboltOutlined />,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
    border: "border-yellow-300",
  },
  [ServiceType.WATER]: {
    icon: <DropboxOutlined />,
    color: "text-blue-500",
    bg: "bg-blue-50",
    border: "border-blue-300",
  },
  [ServiceType.INTERNET]: {
    icon: <WifiOutlined />,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-300",
  },
  [ServiceType.PARKING]: {
    icon: <CarOutlined />,
    color: "text-orange-500",
    bg: "bg-orange-50",
    border: "border-orange-300",
  },
  [ServiceType.CLEANING]: {
    icon: <ClearOutlined />,
    color: "text-teal-600",
    bg: "bg-teal-50",
    border: "border-teal-300",
  },
  [ServiceType.OTHER]: {
    icon: <AppstoreOutlined />,
    color: "text-gray-500",
    bg: "bg-gray-50",
    border: "border-gray-300",
  },
};

export const RoomServiceStep: React.FC<Props> = ({
  rooms,
  services,
  selectedRoom,
  selectedServices,
  onRoomSelect,
  onServiceToggle,
  form,
  onNext,
  onBack,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<number | "all">("all");

  const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort(
    (a, b) => a - b,
  );

  const filteredRooms =
    selectedFloor === "all"
      ? rooms
      : rooms.filter((r) => r.floor === selectedFloor);

  const canProceed = !!selectedRoom;

  const isAllSelected =
    services.length > 0 && selectedServices.length === services.length;
  const isSomeSelected =
    selectedServices.length > 0 && selectedServices.length < services.length;

  const handleToggleAll = (e) => {
    e.stopPropagation();
    const shouldSelectAll = !isAllSelected;

    // Nếu muốn chọn tất cả nhưng đang có một số cái đã chọn -> chọn nốt những cái chưa chọn
    // Nếu muốn bỏ chọn tất cả -> bỏ chọn những cái đã chọn
    services.forEach((service) => {
      const isSelected = selectedServices.some((s) => s.id === service.id);
      if (shouldSelectAll && !isSelected) {
        onServiceToggle(service.id);
      } else if (!shouldSelectAll && isSelected) {
        onServiceToggle(service.id);
      }
    });
  };

  return (
    <div className="flex flex-col gap-7">
      {/* ── Header ── */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-200 flex-shrink-0">
          <HomeOutlined className="text-white text-xl" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#0f2240] m-0 leading-tight">
            Chọn Phòng & Dịch Vụ
          </h2>
          <p className="text-md text-gray-400 m-0 mt-0.5">
            Chọn phòng trước, sau đó thêm các dịch vụ kèm theo
          </p>
        </div>
      </div>

      {/* ── Room selection ── */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              1
            </span>
            <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-widest m-0">
              Chọn phòng
            </h3>
            {selectedRoom && (
              <Tag color="green" className="rounded-full text-lg ml-1">
                <CheckCircleFilled className="mr-1" />
                Đã chọn: {selectedRoom?.roomCode}
              </Tag>
            )}
          </div>

          <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-2">
              Tầng:
            </span>
            <Select
              value={selectedFloor}
              onChange={setSelectedFloor}
              className="min-w-[120px] custom-select-filter"
              variant="borderless"
              options={[
                { value: "all", label: "Tất cả" },
                ...floors.map((f) => ({ value: f, label: `Tầng ${f}` })),
              ]}
            />
          </div>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-sm sm:text-base">
            {selectedFloor === "all"
              ? "Không có phòng trống khả dụng"
              : `Không có phòng trống ở tầng ${selectedFloor}`}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              return (
                <div
                  key={room.id}
                  onClick={() => onRoomSelect(room.id)}
                  className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 group ${
                    isSelected
                      ? "border-indigo-500 bg-gradient-to-br from-indigo-50 to-violet-50 shadow-lg shadow-indigo-100"
                      : "border-gray-100 bg-white hover:border-indigo-200 hover:shadow-md"
                  }`}
                >
                  {/* Selected badge */}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircleFilled className="text-indigo-500 text-xl" />
                    </div>
                  )}

                  {/* Room code + floor */}
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm transition-all duration-300 ${
                          isSelected
                            ? "bg-indigo-500 text-white"
                            : "bg-gray-100 text-gray-400 group-hover:bg-indigo-100 group-hover:text-indigo-500"
                        }`}
                      >
                        <HomeOutlined />
                      </div>
                      <span
                        className={`font-bold text-lg transition-colors duration-300 ${
                          isSelected ? "text-indigo-700" : "text-[#0f2240]"
                        }`}
                      >
                        {room?.roomCode}
                      </span>
                    </div>
                    <span className="text-md text-gray-400">
                      Tầng {room?.floor}
                    </span>
                  </div>

                  {/* Price */}
                  <div
                    className={`text-2xl font-extrabold transition-colors duration-300 ${
                      isSelected ? "text-indigo-600" : "text-gray-800"
                    }`}
                  >
                    {formatCurrency(room?.price || 0)}
                    <span className="text-md font-normal text-gray-400 ml-1">
                      {" "}
                      /tháng
                    </span>
                  </div>

                  {/* Capacity + status */}
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-md text-gray-400">
                      Sức chứa: {room?.capacity} người
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        room.status === RoomStatus.AVAILABLE
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {room.status === RoomStatus.AVAILABLE
                        ? "Còn trống"
                        : room.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Thông tin hợp đồng ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            2
          </span>
          <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-widest m-0">
            Thông tin hợp đồng
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-6 bg-white border-2 border-gray-100 rounded-3xl shadow-sm shadow-gray-50 transition-all hover:border-indigo-100">
          {/* Ngày vào ở */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              <CalendarOutlined className="text-indigo-500 text-md" />
              <span className="text-md font-bold text-gray-700">
                Ngày vào ở
              </span>
            </div>
            <Form.Item
              name="startDate"
              rules={[{ required: true, message: "Vui lòng chọn ngày vào ở" }]}
              style={{ marginBottom: 0 }}
            >
              <DatePicker
                placeholder="Chọn ngày bắt đầu"
                format="DD/MM/YYYY"
                className="h-12 rounded-2xl border-gray-100 bg-gray-50/50 hover:bg-white hover:border-indigo-300 focus:bg-white transition-all w-full"
              />
            </Form.Item>
          </div>

          {/* Ngày thanh toán */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              <CalendarOutlined className="text-indigo-500 text-md" />
              <span className="text-md font-bold text-gray-700">
                Ngày thanh toán
              </span>
            </div>
            <Form.Item
              name="paymentDueDay"
              rules={[
                { required: true, message: "Vui lòng chọn ngày thanh toán" },
              ]}
              style={{ marginBottom: 0 }}
            >
              <Select
                className="h-12 w-full border-gray-100 bg-gray-50/50 hover:bg-white hover:border-indigo-300 focus:bg-white transition-all rounded-2xl"
                placeholder="Chọn ngày thanh toán"
                options={Array.from({ length: 31 }, (_, i) => ({
                  value: i + 1,
                  label: `Ngày ${i + 1}`,
                }))}
              />
            </Form.Item>
          </div>

          {/* Thời gian thuê */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              <ClockCircleOutlined className="text-indigo-500 text-md" />
              <span className="text-md font-bold text-gray-700">
                Thời gian thuê
              </span>
            </div>
            <Form.Item
              name="durationMonths"
              rules={[{ required: true, message: "Vui lòng chọn thời hạn" }]}
              style={{ marginBottom: 0 }}
            >
              <Select
                placeholder="Chọn thời hạn"
                className="h-12 rounded-2xl border-none transition-all w-full custom-select-premium"
                options={[
                  { value: 6, label: "6 tháng" },
                  { value: 12, label: "12 tháng" },
                  { value: 24, label: "24 tháng" },
                ]}
                dropdownClassName="rounded-xl border-none shadow-xl"
              />
            </Form.Item>
          </div>

          {/* Tiền cọc */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              <WalletOutlined className="text-indigo-500 text-md" />
              <span className="text-md font-bold text-gray-700">Tiền cọc</span>
            </div>
            <Form.Item
              name="depositAmount"
              rules={[
                { required: true, message: "Vui lòng nhập số tiền cọc" },
                { pattern: /^[1-9]\d*$/, message: "Số tiền không được bằng 0" },
              ]}
              style={{ marginBottom: 0 }}
            >
              <InputNumber
                placeholder="Nhập số tiền cọc"
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "")}
                addonAfter={
                  <span className="font-bold text-gray-400">VNĐ</span>
                }
                className="w-full input-number-premium"
                controls={false}
              />
            </Form.Item>
          </div>
        </div>
      </div>

      {/* ── Service selection (chỉ hiện khi đã chọn phòng) ── */}
      {selectedRoom && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              3
            </span>
            <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-widest m-0">
              Chọn dịch vụ
            </h3>
            {selectedServices.length > 0 && (
              <Tag color="blue" className="rounded-full text-xs ml-1">
                {selectedServices.length} dịch vụ đã chọn
              </Tag>
            )}
          </div>

          {services.length === 0 ? (
            <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              Không có dịch vụ nào
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {/* Thanh dài kích hoạt chọn dịch vụ */}
              <div
                onClick={() => setIsExpanded(!isExpanded)}
                className={`group flex items-center justify-between p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 gap-2 ${
                  isExpanded
                    ? "border-indigo-500 bg-indigo-50/30 shadow-md shadow-indigo-50"
                    : "border-gray-100 bg-white hover:border-indigo-200 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-4">
                  <div
                    className="flex items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isAllSelected}
                      indeterminate={isSomeSelected}
                      onChange={handleToggleAll}
                      className="scale-110"
                    />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center text-lg group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300">
                    <AppstoreOutlined />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-[#0f2240]">
                      Dịch vụ đi kèm
                    </span>
                    <span className="text-md text-gray-400">
                      {selectedServices.length > 0
                        ? `Đã chọn ${selectedServices.length} dịch vụ`
                        : "Chọn các dịch vụ tiện ích cho phòng này"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {selectedServices.length > 0 && !isExpanded && (
                    <div className="hidden md:flex items-center gap-1.5">
                      {selectedServices.slice(0, 3).map((s) => (
                        <Tag
                          key={s.id}
                          color="blue"
                          className="rounded-full border-none bg-indigo-50 text-indigo-600 font-medium m-0 px-3"
                        >
                          {s.name}
                        </Tag>
                      ))}
                      {selectedServices.length > 3 && (
                        <span className="text-xs text-gray-400 font-medium">
                          +{selectedServices.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  <div
                    className={`p-2 rounded-xl bg-gray-50 text-gray-400 transition-transform duration-300 ${
                      isExpanded
                        ? "rotate-180 text-indigo-500 bg-indigo-50"
                        : ""
                    }`}
                  >
                    <DownOutlined />
                  </div>
                </div>
              </div>

              {/* Danh sách dịch vụ mở rộng */}
              {isExpanded && (
                <div className="p-4 sm:p-6 bg-gray-50/50 border-2 border-gray-50 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
                    {services.map((service) => {
                      const isSelected = selectedServices.some(
                        (s) => s.id === service.id,
                      );
                      const meta =
                        SERVICE_TYPE_META[service.type] ??
                        SERVICE_TYPE_META[ServiceType.OTHER];

                      return (
                        <div
                          key={service.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onServiceToggle(service.id);
                          }}
                          className={`flex items-center gap-3 p-4 bg-white rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                            isSelected
                              ? "border-indigo-500 shadow-sm"
                              : "border-transparent hover:border-gray-200"
                          }`}
                        >
                          <Checkbox
                            checked={isSelected}
                            onChange={() => onServiceToggle(service.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${meta.bg} ${meta.color}`}
                          >
                            {meta.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-md text-[#0f2240] mb-0.5 truncate">
                              {service?.name}
                            </p>
                            <p className="text-[13px] text-gray-400 font-medium m-0">
                              {formatCurrency(service?.unitPrice)}/
                              {service.unit}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-center border-t border-gray-100 pt-5">
                    <Button
                      icon={<CloseOutlined />}
                      onClick={() => setIsExpanded(false)}
                      className="rounded-xl border-gray-200 text-gray-500 font-medium hover:text-indigo-600 hover:border-indigo-200 h-10 px-8 transition-all"
                    >
                      Đóng lại
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Summary & footer buttons ── */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 transition-all duration-300 ${
          selectedRoom
            ? "border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50"
            : "border-gray-100 bg-gray-50"
        }`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Summary */}
          <div className="text-sm sm:text-base text-gray-500 flex flex-wrap items-center gap-2 sm:gap-4 justify-center sm:justify-start">
            {selectedRoom ? (
              <>
                <span>
                  Phòng:{" "}
                  <span className="font-semibold text-indigo-600">
                    {selectedRoom?.roomCode}
                  </span>
                </span>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <span>
                  Dịch vụ:{" "}
                  <span className="font-semibold text-indigo-600">
                    {selectedServices.length}
                  </span>
                </span>
              </>
            ) : (
              <span className="text-gray-400 italic text-center">
                Chưa chọn phòng — vui lòng chọn phòng để tiếp tục
              </span>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={onBack}
              className="rounded-xl px-4 sm:px-5 w-1/2 sm:w-auto"
            >
              Quay lại
            </Button>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              disabled={!canProceed}
              onClick={async () => {
                try {
                  await form.validateFields([
                    "startDate",
                    "durationMonths",
                    "depositAmount",
                    "paymentDueDay",
                  ]);
                  onNext();
                } catch (error) {
                  console.log("Validation error:", error);
                }
              }}
              className="rounded-xl px-4 sm:px-6 w-1/2 sm:w-auto"
            >
              Tiếp theo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
