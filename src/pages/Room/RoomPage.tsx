import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppstoreOutlined, DownloadOutlined, PlusOutlined, TableOutlined } from "@ant-design/icons";
import { Button, Card, message, Segmented, Space, Typography } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { roomApi } from "../../api/room.api";
import type {
  Room,
  RoomFormValues,
  RoomSummary as RoomSummaryData,
} from "../../types/room";
import { RoomStatus } from "../../types/room";
import { useDebounce } from "../../hooks/useDebounce";
import { handleRequestError } from "../../utils/handleRequestError";
import { ROOM_STATUS_CONFIG } from "./constants";
import {
  RoomDetailModal,
  RoomFilter,
  type RoomFilters,
  RoomGrid,
  RoomModal,
  RoomSummary,
  RoomTable,
} from "./components";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;

export const RoomPage: React.FC = () => {
  const [view, setView] = useState<"table" | "grid">("table");
  const queryClient = useQueryClient();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailRoom, setDetailRoom] = useState<Room | null>(null);

  const [filters, setFilters] = useState<RoomFilters>({
    search: "",
    floor: undefined,
    status: undefined,
    tenant: "",
    dateRange: null,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const debouncedSearch = useDebounce(filters.search, 500);
  const debouncedTenant = useDebounce(filters.tenant, 500);

  const { data: roomData, isLoading } = useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => {
      const res = await roomApi.getRooms({ page: 1, limit: 1000 });
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // Lấy dữ liệu tổng quan về phòng
  const { data: summaryData, isLoading: summaryLoading } =
    useQuery<RoomSummaryData>({
      queryKey: ["room-summary"],
      queryFn: () => roomApi.getRoomSummary(),
      staleTime: 1000 * 60 * 5,
    });

  const data = useMemo(() => roomData || [], [roomData]);

  // Làm mới dữ liệu
  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["rooms"] }),
      queryClient.invalidateQueries({ queryKey: ["room-summary"] }),
    ]);
  };

  // Lấy danh sách các tầng
  const floors = useMemo(
    () => [...new Set(data.map((r) => r.floor))] as number[],
    [data],
  );

  // Lọc dữ liệu dựa trên các bộ lọc
  const filteredData = useMemo(() => {
    return data.filter((room) => {
      const matchSearch =
        !debouncedSearch ||
        room.roomCode.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchFloor =
        filters.floor === undefined || room.floor === filters.floor;
      const matchStatus = !filters.status || room.status === filters.status;

      const matchTenant =
        !debouncedTenant ||
        room.description?.toLowerCase().includes(debouncedTenant.toLowerCase());

      const matchDate =
        !filters.dateRange ||
        (room.createdAt &&
          dayjs(room.createdAt).isAfter(filters.dateRange[0].startOf("day")) &&
          dayjs(room.createdAt).isBefore(filters.dateRange[1].endOf("day")));

      return (
        matchSearch && matchFloor && matchStatus && matchTenant && matchDate
      );
    });
  }, [data, debouncedSearch, filters, debouncedTenant]);

  const paginatedData = useMemo(() => {
    const startIndex = (pagination.current - 1) * pagination.pageSize;
    return filteredData.slice(startIndex, startIndex + pagination.pageSize);
  }, [filteredData, pagination]);

  const handleFiltersChange = (newFilters: Partial<RoomFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Reset các bộ lọc về mặc định
  const handleResetFilters = () => {
    setFilters({
      search: "",
      floor: undefined,
      status: undefined,
      tenant: "",
      dateRange: null,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Xử lý xóa phòng
  const handleDeleteRoom = async (id: number) => {
    try {
      await roomApi.deleteRoom(id);
      message.success("Xóa phòng thành công");
      await handleRefresh();
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    }
  };

  // Xử lý thay đổi trạng thái phòng
  const handleUpdateStatus = async (id: number, status: RoomStatus) => {
    try {
      await roomApi.updateRoomStatus(id, status);
      message.success("Cập nhật trạng thái phòng thành công");
      await handleRefresh();
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    }
  };

  // Xử lý mở modal tạo phòng
  const handleCreateRoom = () => {
    setMode("create");
    setSelectedRoom(null);
    setOpen(true);
  };

  // Xử lý mở modal chỉnh sửa phòng
  const handleEditRoom = async (room: Room) => {
    try {
      const res = await roomApi.getRoomById(room.id);
      setSelectedRoom(res);
      setMode("edit");
      setOpen(true);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải thông tin phòng");
    }
  };

  // Xử lý mở modal xem chi tiết phòng
  const handleViewRoom = async (room: Room) => {
    try {
      const res = await roomApi.getRoomById(room.id);
      setDetailRoom(res);
      setDetailOpen(true);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải thông tin chi tiết phòng");
    }
  };

  // Làm mới dữ liệu phòng sau khi chỉnh sửa
  const refreshEditRoom = async () => {
    if (selectedRoom) {
      try {
        const res = await roomApi.getRoomById(selectedRoom.id);
        setSelectedRoom(res);
        await handleRefresh();
      } catch (error) {
        console.error(error);
      }
    }
  };

  // Làm mới dữ liệu phòng sau khi xem chi tiết
  const refreshDetailRoom = async () => {
    if (detailRoom) {
      try {
        const res = await roomApi.getRoomById(detailRoom.id);
        setDetailRoom(res);
        await handleRefresh();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRoom(null);
  };

  // Xử lý submit form tạo/chỉnh sửa phòng
  const handleSubmit = async (values: RoomFormValues) => {
    const payload = {
      ...values,
      floor: Number(values.floor),
      area: Number(values.area),
      capacity: Number(values.capacity),
      price: Number(values.price),
      deposit: Number(values.deposit),
    };
    setModalLoading(true);
    try {
      if (mode === "create") {
        await roomApi.createRoom(payload);
        message.success("Tạo phòng thành công");
        setPagination((prev) => ({ ...prev, current: 1 }));
        await handleRefresh();
        handleClose();
      } else if (mode === "edit" && selectedRoom) {
        await roomApi.updateRoom(selectedRoom.id, payload);
        message.success("Cập nhật phòng thành công");
        await handleRefresh();
        handleClose();
      }
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    } finally {
      setModalLoading(false);
    }
  };

  // Xử lý xuất dữ liệu ra file Excel
  const exportToExcel = () => {
    const exportData = filteredData.map((room, index) => ({
      STT: index + 1,
      "Số Phòng": room.roomCode,
      Tầng: room.floor,
      Tên: room.name,
      "Trạng Thái": ROOM_STATUS_CONFIG[room.status].label,
      "Giá Thuê": room.price,
      "Diện Tích": room.area,
      "Sức chứa": room.capacity,
      "Tiền cọc": room.deposit,
      "Mô Tả": room.description || "",
      "Ngày Tạo": room.createdAt
        ? dayjs(room.createdAt).format("DD/MM/YYYY")
        : "",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Danh Sách Phòng");
    XLSX.writeFile(
      wb,
      `Danh_Sach_Phong_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`,
    );
    message.success("Xuất file Excel thành công!");
  };

  return (
    <div className="room-page">
      <RoomSummary
        summary={summaryData}
        loading={summaryLoading}
        selectedStatus={filters.status}
        onSelectStatus={(status) => handleFiltersChange({ status })}
      />

      <RoomFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        floors={floors}
        showAdvancedFilters={showAdvancedFilters}
        onToggleAdvancedFilters={() =>
          setShowAdvancedFilters(!showAdvancedFilters)
        }
        onResetFilters={handleResetFilters}
      />

      <Card
        title={
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              paddingBlock: 8,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title level={4} style={{ margin: 0 }}>
              Danh sách phòng
            </Title>
            <Space wrap>
              <Segmented<"table" | "grid">
                aria-label="Kiểu hiển thị danh sách phòng"
                value={view}
                onChange={setView}
                options={[
                  { value: "table", icon: <TableOutlined /> },
                  { value: "grid", icon: <AppstoreOutlined /> },
                ]}
              />
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={exportToExcel}
              >
                Xuất file excel
              </Button>

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreateRoom}
              >
                Thêm phòng mới
              </Button>
            </Space>
          </div>
        }
      >
        {view === "table" ? (
          <RoomTable
            rooms={paginatedData}
            loading={isLoading}
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={filteredData.length}
            onView={handleViewRoom}
            onEdit={handleEditRoom}
            onDelete={handleDeleteRoom}
            onUpdateStatus={handleUpdateStatus}
          />
        ) : (
          <RoomGrid
            rooms={paginatedData}
            loading={isLoading}
            onView={handleViewRoom}
            onEdit={handleEditRoom}
            onDelete={handleDeleteRoom}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
        
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={filteredData.length}
          onChange={({ page, limit }) => setPagination({ current: page, pageSize: limit })}
        />
      </Card>

      <RoomModal
        mode={mode}
        open={open}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        initialData={selectedRoom}
        loading={modalLoading}
        onRefresh={refreshEditRoom}
      />

      <RoomDetailModal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        room={detailRoom}
        onRefresh={refreshDetailRoom}
      />
    </div>
  );
};
