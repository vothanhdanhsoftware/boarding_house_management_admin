import React, { useEffect, useMemo, useState } from "react";
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  HomeOutlined,
  SettingOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  message,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { roomApi } from "../../api/room.api";
import type { Room, RoomFormValues } from "../../types/room";
import { RoomStatus } from "../../types/room";
import { useDebounce } from "../../hooks/useDebounce";
import RoomModal from "./components/RoomModal";
import RoomDetailModal from "./components/RoomDetailModal";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;
const { RangePicker } = DatePicker;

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
    color: "#10b981",
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    icon: <CheckCircleOutlined />,
  },
  [RoomStatus.OCCUPIED]: {
    label: "Đang thuê",
    color: "#f43f5e",
    bg: "bg-rose-50",
    text: "text-rose-600",
    icon: <HomeOutlined />,
  },
  [RoomStatus.MAINTENANCE]: {
    label: "Bảo trì",
    color: "#f59e0b",
    bg: "bg-amber-50",
    text: "text-amber-600",
    icon: <SettingOutlined />,
  },
  [RoomStatus.INACTIVE]: {
    label: "Ngừng KD",
    color: "#64748b",
    bg: "bg-slate-100",
    text: "text-slate-600",
    icon: <CloseCircleOutlined />,
  },
};

export const RoomPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Room[]>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailRoom, setDetailRoom] = useState<Room | null>(null);
  const [pendingStatus, setPendingStatus] = useState<{
    id: number;
    status: RoomStatus;
  } | null>(null);

  // States for filters
  const [filters, setFilters] = useState({
    search: "",
    floor: undefined as number | undefined,
    status: undefined as RoomStatus | undefined,
    tenant: "",
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearch = useDebounce(filters.search, 500);
  const debouncedTenant = useDebounce(filters.tenant, 500);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await roomApi.getRooms();
      setData(res.data);
      setPagination((prev) => ({
        ...prev,
        total: res.data.length,
      }));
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
        room.roomCode.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchFloor =
        filters.floor === undefined || room.floor === filters.floor;
      const matchStatus = !filters.status || room.status === filters.status;

      // Tenant filter (searching in description placeholder if tenant info not yet in type)
      const matchTenant =
        !debouncedTenant ||
        room.description?.toLowerCase().includes(debouncedTenant.toLowerCase());

      // Date range filter (created date)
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

  const handleDeleteRoom = async (id: number) => {
    try {
      await roomApi.deleteRoom(id);
      message.success("Xóa phòng thành công");
      fetchRooms();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateStatus = async (id: number, status: RoomStatus) => {
    try {
      await roomApi.updateRoomStatus(id, status);
      message.success("Cập nhật trạng thái phòng thành công");
      fetchRooms();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateRoom = () => {
    setMode("create");
    setSelectedRoom(null);
    setOpen(true);
  };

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

  const handleViewRoom = async (room: Room) => {
    try {
      const res = await roomApi.getRoomById(room.id);
      console.log("RoomPage fetched room images:", res.images);
      setDetailRoom(res);
      setDetailOpen(true);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải thông tin chi tiết phòng");
    }
  };

  const refreshEditRoom = async () => {
    if (selectedRoom) {
      try {
        const res = await roomApi.getRoomById(selectedRoom.id);
        setSelectedRoom(res);
        fetchRooms();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const refreshDetailRoom = async () => {
    if (detailRoom) {
      try {
        const res = await roomApi.getRoomById(detailRoom.id);
        setDetailRoom(res);
        fetchRooms();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRoom(null);
  };

  const handleSubmit = (data: RoomFormValues) => {
    const payload = {
      ...data,
      floor: Number(data.floor),
      area: Number(data.area),
      capacity: Number(data.capacity),
      price: Number(data.price),
      deposit: Number(data.deposit),
    };
    setModalLoading(true);
    if (mode === "create") {
      roomApi
        .createRoom(payload)
        .then(() => {
          message.success("Tạo phòng thành công");
          fetchRooms();
          handleClose();
        })
        .catch((error) => {
          console.error(error);
        })
        .finally(() => {
          setModalLoading(false);
        });
    } else if (mode === "edit" && selectedRoom) {
      roomApi
        .updateRoom(selectedRoom.id, payload)
        .then(() => {
          message.success("Cập nhật phòng thành công");
          fetchRooms();
          handleClose();
        })
        .catch((error) => {
          console.error(error);
        })
        .finally(() => {
          setModalLoading(false);
        });
    }
  };

  const exportToExcel = () => {
    const exportData = filteredData.map((room, index) => ({
      STT: index + 1,
      "Số Phòng": room.roomCode,
      Tầng: room.floor,
      Tên: room.name,
      "Trạng Thái": STATUS_CONFIG[room.status].label,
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

  const columns: ColumnsType<Room> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      width: 60,
      render: (_, __, index) =>
        pagination.total -
        (pagination.current - 1) * pagination.pageSize -
        index,
    },
    {
      title: "Mã phòng",
      dataIndex: "roomCode",
      key: "roomCode",
      fixed: "left",
      render: (text: string) => (
        <Space>
          <span className="font-bold text-indigo-600">{text}</span>
        </Space>
      ),
    },
    {
      title: "Tên phòng",
      dataIndex: "name",
      key: "name",
      render: (text: string) => (
        <Space>
          <span className="font-bold text-indigo-600">{text}</span>
        </Space>
      ),
    },
    {
      title: "Tầng",
      dataIndex: "floor",
      key: "floor",
      align: "center",
      render: (floor) => <Tag color="cyan">Tầng {floor}</Tag>,
    },
    // {
    //   title: "Trạng thái (Chọn để thay đổi)",
    //   dataIndex: "status",
    //   key: "status",
    //   render: (status: RoomStatus, record: Room) => (
    //     <Select
    //       value={status}
    //       style={{ minWidth: 140 }}
    //       onChange={(value: RoomStatus) => handleUpdateStatus(record.id, value)}
    //       variant="borderless"
    //     >
    //       {Object.values(RoomStatus).map((status) => {
    //         const color = STATUS_CONFIG[status];
    //         return (
    //           <Select.Option key={status} value={status}>
    //             <Tag color={color.color}>{color.label}</Tag>
    //           </Select.Option>
    //         );
    //       })}
    //     </Select>
    //   ),
    // },
    {
      title: "Trạng thái (Chọn để thay đổi)",
      dataIndex: "status",
      key: "status",
      render: (status: RoomStatus, record: Room) => (
        <>
          <Select
            value={status}
            style={{ minWidth: 140 }}
            variant="borderless"
            onChange={(value: RoomStatus) =>
              setPendingStatus({ id: record.id, status: value })
            }
          >
            {Object.values(RoomStatus).map((s) => {
              const cfg = STATUS_CONFIG[s];
              return (
                <Select.Option key={s} value={s}>
                  <Tag color={cfg.color}>{cfg.label}</Tag>
                </Select.Option>
              );
            })}
          </Select>

          <Popconfirm
            title="Xác nhận thay đổi trạng thái"
            description={
              pendingStatus?.id === record.id
                ? `Chuyển sang "${STATUS_CONFIG[pendingStatus.status].label}"?`
                : ""
            }
            open={pendingStatus?.id === record.id}
            onConfirm={() => {
              if (pendingStatus)
                handleUpdateStatus(pendingStatus.id, pendingStatus.status);
              setPendingStatus(null);
            }}
            onCancel={() => setPendingStatus(null)}
            okText="Xác nhận"
            cancelText="Hủy"
          />
        </>
      ),
    },
    {
      title: "Giá thuê",
      dataIndex: "price",
      key: "price",
      render: (price) => (
        <span className="font-semibold text-emerald-600">
          {new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(price)}
        </span>
      ),
    },
    {
      title: "Tiền cọc",
      dataIndex: "deposit",
      key: "deposit",
      render: (deposit) => (
        <span className="font-semibold text-orange-500">
          {new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(deposit)}
        </span>
      ),
    },
    {
      title: "Diện tích",
      dataIndex: "area",
      key: "area",
      render: (area) => `${area} m²`,
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
      key: "capacity",
      render: (capacity) => `${capacity} người`,
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      render: (text) => text || "Chưa có mô tả",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) =>
        date ? dayjs(date).format("DD/MM/YYYY HH:mm:ss") : "N/A",
    },
    {
      title: "Người tạo",
      dataIndex: "creator",
      key: "creator",
      render: (creator) => creator?.username || "N/A",
    },
    {
      title: "Người cập nhật",
      dataIndex: "updater",
      key: "updater",
      render: (updater) => updater?.username || "N/A",
    },
    {
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date: string) =>
        date ? dayjs(date).format("DD/MM/YYYY HH:mm:ss") : "N/A",
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: "right",
      render: (_, record: Room) => (
        <Space size="small">
          {/* Xem chi tiết */}
          <Button
            type="text"
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => handleViewRoom(record)}
          />
          {/* Chỉnh sửa */}
          <Button
            type="text"
            icon={<EditOutlined />}
            title="Chỉnh sửa"
            onClick={() => handleEditRoom(record)}
          />
          {/* Xóa */}
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa phòng này?"
            onConfirm={() => handleDeleteRoom(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="text" icon={<DeleteOutlined />} title="Xóa" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="room-page">
      {/* Bộ lọc */}
      <Card className="mb-4 shadow-sm border-0 rounded-2xl">
        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} md={8} lg={10}>
            <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
              Tìm kiếm
            </p>
            <Input
              placeholder="Tìm kiếm theo số phòng..."
              value={filters.search}
              className="w-full h-12 rounded-2xl border-slate-100 shadow-sm"
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
              prefix={<FilterOutlined className="text-slate-400" />}
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={14}>
            <Space size="middle" className="h-12 flex items-end">
              <Button
                type={showAdvancedFilters ? "primary" : "default"}
                icon={<FilterOutlined />}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Bộ lọc nâng cao
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Làm mới
              </Button>
            </Space>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Tầng
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn tầng"
                  value={filters.floor}
                  onChange={(val) => setFilters({ ...filters, floor: val })}
                  allowClear
                >
                  {floors.map((f) => (
                    <Select.Option key={f} value={f}>
                      Tầng {f}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Trạng thái
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn trạng thái"
                  value={filters.status}
                  onChange={(val) => setFilters({ ...filters, status: val })}
                  allowClear
                >
                  {Object.values(RoomStatus).map((s) => (
                    <Select.Option key={s} value={s}>
                      {STATUS_CONFIG[s].label}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Tìm khách thuê
                </p>
                <Input
                  placeholder="Nhập tên khách thuê..."
                  value={filters.tenant}
                  className="w-full h-12 rounded-2xl border-slate-100 shadow-sm"
                  onChange={(e) =>
                    setFilters({ ...filters, tenant: e.target.value })
                  }
                  allowClear
                />
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Thời gian tạo
                </p>
                <RangePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.dateRange}
                  onChange={(val) => setFilters({ ...filters, dateRange: val })}
                />
              </Col>
            </>
          )}
        </Row>
      </Card>

      {/* Bảng dữ liệu */}
      <Card
        title={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title
              level={4}
              style={{
                margin: 0,
                fontFamily: "sans-serif",
                fontStyle: "italic",
              }}
            >
              Danh sách phòng
            </Title>

            {/* Thao tác */}
            <Space>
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
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={filteredData.length}
          onChange={({ page, limit }) => {
            setPagination((prev) => ({
              ...prev,
              current: page,
              pageSize: limit,
            }));
          }}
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

      <style>{`
        /* Custom Select Styling */
        .ant-select-selector {
          border-radius: 16px !important;
          border-color: #f1f5f9 !important;
          background: #fff !important;
          height: 48px !important;
          padding: 0 16px !important;
          display: flex;
          align-items: center;
        }
        .ant-select-focused:not(.ant-select-disabled).ant-select:not(.ant-select-customize-input) .ant-select-selector {
          border-color: #6366f1 !important;
          background: #fff !important;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.05) !important;
        }
        .ant-picker {
          border-radius: 16px !important;
        }
      `}</style>
    </div>
  );
};
