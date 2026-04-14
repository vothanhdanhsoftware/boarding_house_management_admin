// RoomPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Input,
  Select,
  Button,
  message,
  Typography,
  Tooltip,
  Badge,
  Tag,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  ReloadOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SettingOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import { roomApi } from "../../api/room.api";
import type { Room } from "../../types/room";
import { RoomStatus } from "../../types/room";
import { useDebounce } from "../../hooks/useDebounce";

const { Title, Text } = Typography;

const STATUS_CONFIG: Record<
  RoomStatus,
  {
    label: string;
    color: string;
    bg: string;
    text: string;
    icon: React.ReactNode;
  }
> = {
  [RoomStatus.AVAILABLE]: {
    label: "Còn trống",
    color: "#22c55e",
    bg: "bg-green-50",
    text: "text-green-700",
    icon: <CheckCircleOutlined />,
  },
  [RoomStatus.OCCUPIED]: {
    label: "Đang thuê",
    color: "#ef4444",
    bg: "bg-red-50",
    text: "text-red-700",
    icon: <HomeOutlined />,
  },
  [RoomStatus.MAINTENANCE]: {
    label: "Bảo trì",
    color: "#f59e0b",
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: <SettingOutlined />,
  },
  [RoomStatus.INACTIVE]: {
    label: "Ngừng KD",
    color: "#6b7280",
    bg: "bg-gray-100",
    text: "text-gray-700",
    icon: <CloseCircleOutlined />,
  },
};

export const RoomPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Room[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    floor: undefined as number | undefined,
    status: undefined as RoomStatus | undefined,
  });
  const debouncedSearch = useDebounce(filters.search, 500);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await roomApi.getRooms();
      setData(res.data);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải danh sách phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const floors = useMemo(
    () => [...new Set(data.map((r) => r.floor))].sort((a, b) => a - b),
    [data],
  );

  const filteredData = useMemo(() => {
    return data.filter((room) => {
      const matchSearch =
        !debouncedSearch ||
        room.roomNumber.toString().includes(debouncedSearch);
      const matchFloor =
        filters.floor === undefined || room.floor === filters.floor;
      const matchStatus = !filters.status || room.status === filters.status;
      return matchSearch && matchFloor && matchStatus;
    });
  }, [data, debouncedSearch, filters]);

  const groupedByFloor = useMemo(() => {
    const groups: Record<number, Room[]> = {};
    filteredData.forEach((room) => {
      if (!groups[room.floor]) groups[room.floor] = [];
      groups[room.floor].push(room);
    });
    return groups;
  }, [filteredData]);

  const stats = useMemo(
    () => ({
      total: data.length,
      available: data.filter((r) => r.status === RoomStatus.AVAILABLE).length,
      occupied: data.filter((r) => r.status === RoomStatus.OCCUPIED).length,
      maintenance: data.filter((r) => r.status === RoomStatus.MAINTENANCE)
        .length,
      inactive: data.filter((r) => r.status === RoomStatus.INACTIVE).length,
    }),
    [data],
  );

  const handleResetFilters = () => {
    setFilters({ search: "", floor: undefined, status: undefined });
  };

  const statCards = [
    {
      label: "Tổng phòng",
      value: stats.total,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      icon: <HomeOutlined className="text-2xl" />,
    },
    {
      label: "Còn trống",
      value: stats.available,
      color: "text-green-600",
      bg: "bg-green-50",
      icon: <CheckCircleOutlined className="text-2xl" />,
    },
    {
      label: "Đang thuê",
      value: stats.occupied,
      color: "text-red-600",
      bg: "bg-red-50",
      icon: <HomeOutlined className="text-2xl" />,
    },
    {
      label: "Bảo trì",
      value: stats.maintenance,
      color: "text-amber-600",
      bg: "bg-amber-50",
      icon: <SettingOutlined className="text-2xl" />,
    },
  ];

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Title level={2} className="!mb-1 font-extrabold tracking-tight">
            Quản lý phòng
          </Title>
          <Text className="text-gray-500 text-base">
            Xem trạng thái và quản lý danh sách phòng của bạn
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          className="bg-indigo-600 hover:bg-indigo-700 h-12 px-6 rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center"
        >
          Thêm phòng mới
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5"
          >
            <div
              className={`${s.bg} ${s.color} w-14 h-14 rounded-2xl flex items-center justify-center`}
            >
              {s.icon}
            </div>
            <div>
              <p className="text-gray-500 font-medium mb-0.5">{s.label}</p>
              <h3 className={`text-3xl font-black ${s.color}`}>{s.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar & Filters */}
      <div className="bg-white/70 backdrop-blur-md p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Input
              placeholder="Tìm theo số phòng..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              prefix={<SearchOutlined className="text-gray-400" />}
              allowClear
              className="h-12 rounded-xl border-gray-200 hover:border-indigo-400 focus:border-indigo-400 px-4"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              placeholder={
                <div className="flex items-center gap-2">
                  <FilterOutlined className="text-xs" />
                  <span>Tầng</span>
                </div>
              }
              value={filters.floor}
              onChange={(v) => setFilters({ ...filters, floor: v })}
              allowClear
              className="w-[140px] h-12"
              dropdownClassName="rounded-xl overflow-hidden p-1 shadow-xl border-none"
              options={floors.map((f) => ({ value: f, label: `Tầng ${f}` }))}
            />

            <Select
              placeholder="Tất cả trạng thái"
              value={filters.status}
              onChange={(v) => setFilters({ ...filters, status: v })}
              allowClear
              className="w-[200px] h-12"
              options={Object.values(RoomStatus).map((s) => ({
                value: s,
                label: (
                  <div className="flex items-center gap-2">
                    <Badge color={STATUS_CONFIG[s].color} />
                    <span>{STATUS_CONFIG[s].label}</span>
                  </div>
                ),
              }))}
            />

            <Button
              icon={<ReloadOutlined />}
              onClick={handleResetFilters}
              className="h-12 w-12 rounded-xl flex items-center justify-center hover:text-indigo-600 hover:border-indigo-600"
            />
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-50">
          {Object.values(RoomStatus).map((s) => {
            const cfg = STATUS_CONFIG[s];
            return (
              <Tag
                key={s}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border-none font-medium text-xs ${cfg.bg} ${cfg.text}`}
              >
                {cfg.icon}
                {cfg.label}
              </Tag>
            );
          })}
        </div>
      </div>

      {/* Room Grid */}
      <div className="space-y-12 pb-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <ReloadOutlined className="text-4xl text-indigo-200 animate-spin" />
            <Text className="text-gray-400 font-medium">
              Đang tải dữ liệu...
            </Text>
          </div>
        ) : Object.keys(groupedByFloor).length > 0 ? (
          Object.keys(groupedByFloor)
            .map(Number)
            .sort((a, b) => a - b)
            .map((floor) => (
              <div key={floor} className="space-y-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl font-bold text-gray-800 shrink-0">
                    Tầng {floor}
                  </h3>
                  <div className="h-px bg-gradient-to-r from-gray-200 to-transparent flex-1" />
                  <span className="text-sm font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
                    {groupedByFloor[floor].length} phòng
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                  {groupedByFloor[floor].map((room) => {
                    const cfg = STATUS_CONFIG[room.status];
                    return (
                      <Tooltip
                        key={room.id}
                        arrow={false}
                        overlayInnerStyle={{
                          borderRadius: "16px",
                          padding: "16px",
                          background: "#fff",
                          color: "#1f2937",
                          boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                        }}
                        title={
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">
                                Số phòng
                              </p>
                              <p className="text-lg font-black text-indigo-600">
                                {room.roomNumber}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">
                                  Giá thuê
                                </p>
                                <p className="font-bold">
                                  {new Intl.NumberFormat("vi-VN", {
                                    style: "currency",
                                    currency: "VND",
                                  }).format(room.price)}
                                </p>
                              </div>
                              <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">
                                  Trạng thái
                                </p>
                                <Tag
                                  className={`${cfg.bg} ${cfg.text} border-none rounded-md text-[10px] font-bold`}
                                >
                                  {cfg.label}
                                </Tag>
                              </div>
                            </div>
                            <div className="flex gap-2 pt-2">
                              <Button
                                size="small"
                                block
                                className="rounded-lg text-xs font-bold border-gray-100 hover:bg-gray-50"
                              >
                                Chi tiết
                              </Button>
                              <Button
                                size="small"
                                type="primary"
                                block
                                className="rounded-lg text-xs font-bold bg-indigo-600 shadow-none"
                              >
                                Sửa
                              </Button>
                            </div>
                          </div>
                        }
                      >
                        <div
                          className={`
                            group relative aspect-square rounded-2xl border-2 transition-all duration-300 overflow-hidden cursor-pointer
                            flex flex-col items-center justify-center gap-2
                            hover:scale-105 active:scale-95
                            ${
                              room.status === RoomStatus.AVAILABLE
                                ? "bg-white border-gray-100 hover:border-green-400 hover:shadow-green-100 hover:shadow-xl"
                                : ""
                            }
                            ${
                              room.status === RoomStatus.OCCUPIED
                                ? "bg-red-50/50 border-red-100 hover:border-red-400 hover:shadow-red-100 hover:shadow-xl"
                                : ""
                            }
                            ${
                              room.status === RoomStatus.MAINTENANCE
                                ? "bg-amber-50/50 border-amber-100 hover:border-amber-400 hover:shadow-amber-100 hover:shadow-xl"
                                : ""
                            }
                            ${
                              room.status === RoomStatus.INACTIVE
                                ? "bg-gray-50 border-gray-200 opacity-60"
                                : ""
                            }
                          `}
                        >
                          {/* Inner Circle Decoration */}
                          <div
                            className={`
                            absolute -top-4 -right-4 w-12 h-12 rounded-full opacity-0 group-hover:opacity-20 transition-opacity
                            ${cfg.bg}
                          `}
                          />

                          <span
                            className={`text-2xl font-black ${cfg.text} group-hover:scale-110 transition-transform`}
                          >
                            {room.name}
                          </span>

                          <div
                            className={`w-1.5 h-1.5 rounded-full ${room.status === RoomStatus.AVAILABLE ? "bg-green-500 animate-pulse" : "bg-current opacity-30"}`}
                          />
                        </div>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            ))
        ) : (
          <div className="flex flex-col items-center justify-center py-32 bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-200">
            <HomeOutlined className="text-6xl text-gray-200 mb-4" />
            <h3 className="text-xl font-bold text-gray-400">
              Không tìm thấy phòng nào
            </h3>
            <p className="text-gray-400">
              Thử thay đổi bộ lọc hoặc thêm phòng mới
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        .ant-select-selector {
          border-radius: 12px !important;
          border-color: #e5e7eb !important;
        }
        .ant-select-focused:not(.ant-select-disabled).ant-select:not(.ant-select-customize-input) .ant-select-selector {
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
      `}</style>
    </div>
  );
};
