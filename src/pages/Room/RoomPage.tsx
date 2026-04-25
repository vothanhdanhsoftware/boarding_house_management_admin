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
  Segmented,
  Table,
  Pagination,
  DatePicker,
  Row,
  Col,
  Card,
  Space,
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
  AppstoreOutlined,
  BarsOutlined,
  ExportOutlined,
  DownOutlined,
  UpOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { roomApi } from "../../api/room.api";
import type { Room } from "../../types/room";
import { RoomStatus } from "../../types/room";
import { useDebounce } from "../../hooks/useDebounce";

const { Title, Text } = Typography;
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
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isAdvancedVisible, setIsAdvancedVisible] = useState(false);

  // States for filters
  const [filters, setFilters] = useState({
    search: "",
    floor: undefined as number | undefined,
    status: undefined as RoomStatus | undefined,
    tenant: "",
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const debouncedSearch = useDebounce(filters.search, 500);
  const debouncedTenant = useDebounce(filters.tenant, 500);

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

      // Tenant filter (searching in name/description placeholder if tenant info not yet in type)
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

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const groupedByFloor = useMemo(() => {
    const groups: Record<number, Room[]> = {};
    paginatedData.forEach((room) => {
      if (!groups[room.floor]) groups[room.floor] = [];
      groups[room.floor].push(room);
    });
    return groups;
  }, [paginatedData]);

  const handleResetFilters = () => {
    setFilters({
      search: "",
      floor: undefined,
      status: undefined,
      tenant: "",
      dateRange: null,
    });
    setCurrentPage(1);
  };

  const exportToExcel = () => {
    const exportData = filteredData.map((room) => ({
      "Số Phòng": room.roomNumber,
      Tầng: room.floor,
      Tên: room.name,
      "Trạng Thái": STATUS_CONFIG[room.status].label,
      "Giá Thuê": room.price,
      "Diện Tích": room.area,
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
      title: "Số phòng",
      dataIndex: "roomNumber",
      key: "roomNumber",
      render: (text, record) => (
        <Space>
          <span className="font-bold text-indigo-600">{text}</span>
          <Tag color="blue">{record.name}</Tag>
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
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: RoomStatus) => {
        const cfg = STATUS_CONFIG[status];
        return (
          <Tag
            icon={cfg.icon}
            color={cfg.color}
            className="rounded-full px-3 py-0.5 font-medium"
          >
            {cfg.label}
          </Tag>
        );
      },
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
      title: "Diện tích",
      dataIndex: "area",
      key: "area",
      render: (area) => `${area} m²`,
    },
    {
      title: "Hành động",
      key: "action",
      align: "right",
      render: () => (
        <Space>
          <Button type="text" icon={<SettingOutlined />} />
          <Button type="link" className="font-bold">
            Chi tiết
          </Button>
        </Space>
      ),
    },
  ];

  const statCards = [
    {
      label: "Tổng phòng",
      value: stats.total,
      color: "text-indigo-600",
      bg: "bg-indigo-50/50",
      icon: <HomeOutlined className="text-2xl" />,
    },
    {
      label: "Còn trống",
      value: stats.available,
      color: "text-emerald-600",
      bg: "bg-emerald-50/50",
      icon: <CheckCircleOutlined className="text-2xl" />,
    },
    {
      label: "Đang thuê",
      value: stats.occupied,
      color: "text-rose-600",
      bg: "bg-rose-50/50",
      icon: <HomeOutlined className="text-2xl" />,
    },
    {
      label: "Bảo trì",
      value: stats.maintenance,
      color: "text-amber-600",
      bg: "bg-amber-50/50",
      icon: <SettingOutlined className="text-2xl" />,
    },
  ];

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Title
            level={2}
            className="!mb-1 font-black tracking-tight text-slate-800"
          >
            Quản lý phòng
          </Title>
          <Text className="text-slate-400 text-base font-medium">
            Quản lý và theo dõi trạng thái danh sách phòng tập trung
          </Text>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={exportToExcel}
            icon={<ExportOutlined />}
            size="large"
            className="rounded-xl font-bold h-12 px-6 border-slate-200 hover:text-emerald-600 hover:border-emerald-600"
          >
            Xuất Excel
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            className="bg-indigo-600 hover:bg-indigo-700 h-12 px-6 rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center"
          >
            Thêm phòng mới
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((s) => (
          <Card
            key={s.label}
            bordered={false}
            className={`rounded-[2rem] border border-white/50 shadow-sm transition-all hover:translate-y-[-4px] hover:shadow-xl ${s.bg} backdrop-blur-md`}
            bodyStyle={{ padding: "24px" }}
          >
            <div className="flex items-center gap-5">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-white shadow-sm ${s.color}`}
              >
                {s.icon}
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-0.5">
                  {s.label}
                </p>
                <h3 className={`text-3xl font-black ${s.color}`}>{s.value}</h3>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Control Panel */}
      <div className="bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
        <div className="p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[300px] flex items-center gap-4">
              <Input
                placeholder="Tìm kiếm theo số phòng..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                prefix={<SearchOutlined className="text-slate-400" />}
                allowClear
                className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 hover:bg-white transition-all focus:bg-white"
              />
              <Button
                icon={isAdvancedVisible ? <UpOutlined /> : <DownOutlined />}
                onClick={() => setIsAdvancedVisible(!isAdvancedVisible)}
                className={`h-12 rounded-2xl px-6 font-bold flex items-center gap-2 border-slate-100 hover:text-indigo-600 ${isAdvancedVisible ? "bg-indigo-50 text-indigo-600 border-indigo-100" : ""}`}
              >
                <FilterOutlined />
                Bộ lọc nâng cao
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <Segmented
                size="large"
                value={viewMode}
                onChange={(v) => setViewMode(v as "grid" | "table")}
                className="p-1 bg-slate-100 rounded-2xl font-bold"
                options={[
                  { label: "Lưới", value: "grid", icon: <AppstoreOutlined /> },
                  { label: "Bảng", value: "table", icon: <BarsOutlined /> },
                ]}
              />
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
                className="h-12 w-12 rounded-2xl flex items-center justify-center border-slate-100 text-slate-400 hover:text-indigo-600"
              />
            </div>
          </div>

          {/* Advanced Filter Content */}
          {isAdvancedVisible && (
            <div className="pt-4 border-t border-slate-50 animate-slide-down">
              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2 ml-1">
                    Thời gian tạo
                  </p>
                  <RangePicker
                    className="w-full h-12 rounded-2xl border-slate-100"
                    placeholder={["Từ ngày", "Đến ngày"]}
                    value={filters.dateRange}
                    onChange={(val) =>
                      setFilters({ ...filters, dateRange: val })
                    }
                  />
                </Col>
                <Col xs={24} md={5}>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2 ml-1">
                    Trạng thái
                  </p>
                  <Select
                    placeholder="Tất cả trạng thái"
                    value={filters.status}
                    onChange={(v) => setFilters({ ...filters, status: v })}
                    allowClear
                    className="w-full h-12"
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
                </Col>
                <Col xs={12} md={4}>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2 ml-1">
                    Tầng
                  </p>
                  <Select
                    placeholder="Tầng"
                    value={filters.floor}
                    onChange={(v) => setFilters({ ...filters, floor: v })}
                    allowClear
                    className="w-full h-12"
                    options={floors.map((f) => ({
                      value: f,
                      label: `Tầng ${f}`,
                    }))}
                  />
                </Col>
                <Col xs={12} md={7}>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2 ml-1">
                    Tìm khách thuê
                  </p>
                  <Input
                    placeholder="Nhập tên khách thuê..."
                    value={filters.tenant}
                    onChange={(e) =>
                      setFilters({ ...filters, tenant: e.target.value })
                    }
                    prefix={<UserOutlined className="text-slate-400" />}
                    className="h-12 rounded-2xl border-slate-100"
                  />
                </Col>
              </Row>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6 bg-white/50 backdrop-blur rounded-[3rem] border border-slate-50/50">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
              <ReloadOutlined className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl text-indigo-400" />
            </div>
            <Text className="text-slate-400 font-bold tracking-widest uppercase text-xs">
              Đang làm mới dữ liệu...
            </Text>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white/40 backdrop-blur rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <HomeOutlined className="text-5xl text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-400 mb-2">
              Không tìm thấy phòng nào
            </h3>
            <p className="text-slate-400 font-medium">
              Thử thay đổi bộ lọc hoặc thêm phòng mới để bắt đầu
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="space-y-12">
            {Object.keys(groupedByFloor)
              .map(Number)
              .sort((a, b) => a - b)
              .map((floor) => (
                <div key={floor} className="space-y-8">
                  <div className="flex items-center gap-6 px-2">
                    <div className="bg-indigo-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg shadow-indigo-100">
                      {floor}
                    </div>
                    <div className="flex flex-col">
                      <h3 className="text-2xl font-black text-slate-800 leading-none mb-1">
                        Tầng {floor}
                      </h3>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {groupedByFloor[floor].length} phòng sẵn sàng
                      </span>
                    </div>
                    <div className="h-px bg-slate-100 flex-1" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
                    {groupedByFloor[floor].map((room) => {
                      const cfg = STATUS_CONFIG[room.status];
                      return (
                        <Tooltip
                          key={room.id}
                          arrow={false}
                          overlayInnerStyle={{
                            borderRadius: "24px",
                            padding: "20px",
                            background: "#fff",
                            color: "#1e293b",
                            boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.15)",
                            border: "1px solid #f1f5f9",
                          }}
                          title={
                            <div className="space-y-4 w-56">
                              <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">
                                  Thông tin phòng
                                </p>
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xl font-black text-indigo-600 leading-none">
                                    {room.roomNumber}
                                  </h4>
                                  <span className="text-xs font-bold text-slate-400 ">
                                    {room.name}
                                  </span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl">
                                <div>
                                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">
                                    Giá thuê
                                  </p>
                                  <p className="font-black text-xs">
                                    {new Intl.NumberFormat("vi-VN", {
                                      style: "currency",
                                      currency: "VND",
                                    }).format(room.price)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">
                                    Diện tích
                                  </p>
                                  <p className="font-black text-xs">
                                    {room.area} m²
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="middle"
                                  block
                                  className="rounded-xl text-xs font-bold border-slate-100 hover:text-indigo-600 hover:border-indigo-100 bg-white"
                                >
                                  Chi tiết
                                </Button>
                                <Button
                                  size="middle"
                                  type="primary"
                                  block
                                  className="rounded-xl text-xs font-bold bg-indigo-600 shadow-none border-none"
                                >
                                  Chỉnh sửa
                                </Button>
                              </div>
                            </div>
                          }
                        >
                          <div
                            className={`
                              group relative aspect-[4/5] rounded-[2rem] border-2 transition-all duration-500 overflow-hidden cursor-pointer
                              flex flex-col items-center justify-center gap-3
                              hover:-translate-y-2
                              ${
                                room.status === RoomStatus.AVAILABLE
                                  ? "bg-white border-slate-50 hover:border-emerald-200 hover:shadow-emerald-100/50 hover:shadow-2xl"
                                  : ""
                              }
                              ${
                                room.status === RoomStatus.OCCUPIED
                                  ? "bg-rose-50/30 border-rose-50/50 hover:border-rose-300 hover:shadow-rose-100/50 hover:shadow-2xl"
                                  : ""
                              }
                              ${
                                room.status === RoomStatus.MAINTENANCE
                                  ? "bg-amber-50/30 border-amber-50/50 hover:border-amber-300 hover:shadow-amber-100/50 hover:shadow-2xl"
                                  : ""
                              }
                              ${
                                room.status === RoomStatus.INACTIVE
                                  ? "bg-slate-50 border-slate-100 opacity-60 grayscale"
                                  : ""
                              }
                            `}
                          >
                            <div
                              className={`
                                absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-0 group-hover:opacity-10 transition-all duration-700
                                ${cfg.bg} scale-150
                            `}
                            />

                            <div
                              className={`w-12 h-12 rounded-2xl ${cfg.bg} ${cfg.text} flex items-center justify-center text-xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6`}
                            >
                              {cfg.icon}
                            </div>

                            <div className="text-center px-4">
                              <span
                                className={`block text-2xl font-black ${cfg.text} transition-all`}
                              >
                                {room.roomNumber}
                              </span>
                              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                {cfg.label}
                              </span>
                            </div>

                            <div
                              className={`w-2 h-2 rounded-full absolute bottom-6 ${room.status === RoomStatus.AVAILABLE ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" : "bg-slate-300 opacity-50"}`}
                            />
                          </div>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-100/50">
            <Table
              columns={columns}
              dataSource={paginatedData}
              pagination={false}
              rowKey="id"
              className="room-table"
              rowClassName="transition-colors hover:bg-slate-50/50"
            />
          </div>
        )}
      </div>

      {/* Pagination Container */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-xl px-8 py-4 rounded-3xl border border-white/50 shadow-2xl flex items-center gap-8 animate-slide-up z-40">
        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
          <span className="text-indigo-600">{filteredData.length}</span> phòng
          được tìm thấy
        </div>
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={filteredData.length}
          onChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          }}
          showSizeChanger
          onShowSizeChange={(_, size) => setPageSize(size)}
          className="custom-pagination"
        />
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-down {
          from { opacity: 0; height: 0; transform: translateY(-10px); }
          to { opacity: 1; height: auto; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translate(-50%, 20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in {
          animation: fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-down {
          animation: slide-down 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-up {
          animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        /* Custom Select Styling */
        .ant-select-selector {
          border-radius: 16px !important;
          border-color: #f1f5f9 !important;
          background: #f8fafc !important;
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

        /* Custom Table Styling */
        .room-table .ant-table-thead > tr > th {
          background: #f8fafc;
          color: #64748b;
          font-weight: 800;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #f1f5f9;
        }
        .room-table .ant-table-tbody > tr > td {
          padding: 20px 16px;
        }
        
        /* Custom Pagination Styling */
        .custom-pagination .ant-pagination-item {
          border-radius: 10px;
          border: none;
          font-weight: 700;
          background: #f1f5f9;
        }
        .custom-pagination .ant-pagination-item-active {
          background: #6366f1;
        }
        .custom-pagination .ant-pagination-item-active a {
          color: #fff !important;
        }
      `}</style>
    </div>
  );
};
