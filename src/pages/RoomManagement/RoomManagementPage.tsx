import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  Row,
  Col,
  Typography,
  Modal,
  Button,
  Divider,
  InputNumber,
  message,
  Tag,
  Spin,
  DatePicker,
  Table,
  Input,
  Tabs,
  Badge,
} from "antd";
import {
  HomeOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  AppstoreOutlined,
  PrinterOutlined,
  FileExcelOutlined,
  UserOutlined,
  PhoneOutlined,
  CalendarOutlined,
  ThunderboltOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowRightOutlined,
  InfoCircleOutlined,
  BellOutlined,
  SendOutlined,
  DollarOutlined,
  MailOutlined,
  HistoryOutlined,
  FileTextOutlined,
  EditOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { type Room, RoomStatus } from "../../types/room";

const { Title, Text } = Typography;
const { TextArea } = Input;

// ─── Constants & Mock Data ──────────────────────────────────────────────────
interface Tenant {
  name: string;
  phone: string;
  idCard: string;
  moveInDate: string;
}

interface UtilityReading {
  month: dayjs.Dayjs;
  electricOld: number | null;
  electricNew: number | null;
  waterOld: number | null;
  waterNew: number | null;
}

const ELECTRIC_PRICE = 3500;
const WATER_PRICE = 100000; // Cố định mỗi tháng

const EXTRA_SERVICES_LIST = [
  { id: "wifi", name: "Wifi", price: 100000, detail: "Trọn gói" },
  { id: "trash", name: "Rác", price: 20000, detail: "Cố định/tháng" },
  { id: "tivi", name: "Tivi", price: 50000, detail: "Cáp HD" },
  { id: "cleaning", name: "Dọn dẹp", price: 150000, detail: "2 lần/tuần" },
  { id: "parking", name: "Gửi xe", price: 50000, detail: "Xe máy" },
];

const MOCK_TENANTS: Record<number, Tenant> = {
  2: {
    name: "Nguyễn Văn An",
    phone: "0901234567",
    idCard: "012345678901",
    moveInDate: "2024-01-15",
  },
  5: {
    name: "Trần Thị Bích",
    phone: "0912345678",
    idCard: "098765432109",
    moveInDate: "2023-11-01",
  },
};

const MOCK_BILL_HISTORY = [
  {
    id: 1,
    month: "03/2026",
    total: 3200000,
    status: "PAID",
    date: "2026-03-05",
  },
  {
    id: 2,
    month: "02/2026",
    total: 3150000,
    status: "PAID",
    date: "2026-02-04",
  },
  {
    id: 3,
    month: "01/2026",
    total: 3400000,
    status: "PAID",
    date: "2026-01-06",
  },
];

const MOCK_ROOMS: any[] = [
  {
    id: 1,
    boardingHouseId: 1,
    name: "R101",
    block: "R",
    roomNumber: 101,
    floor: 1,
    area: 35,
    capacity: 3,
    price: 2500000,
    deposit: 1000000,
    status: RoomStatus.AVAILABLE,
    description: "Phòng thoáng mát",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    boardingHouseId: 1,
    name: "R102",
    block: "R",
    roomNumber: 102,
    floor: 1,
    area: 35,
    capacity: 3,
    price: 2500000,
    deposit: 1000000,
    status: RoomStatus.OCCUPIED,
    isOverdue: true,
    paymentDate: "2026-04-25",
    description: "Cạnh cầu thang",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    boardingHouseId: 1,
    name: "R103",
    block: "R",
    roomNumber: 103,
    floor: 1,
    area: 35,
    capacity: 3,
    price: 2500000,
    deposit: 1000000,
    status: RoomStatus.MAINTENANCE,
    description: "Đang sơn lại",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    boardingHouseId: 1,
    name: "R104",
    block: "R",
    roomNumber: 104,
    floor: 1,
    area: 40,
    capacity: 4,
    price: 3000000,
    deposit: 1000000,
    status: RoomStatus.AVAILABLE,
    description: "Phòng góc",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    boardingHouseId: 1,
    name: "R201",
    block: "R",
    roomNumber: 201,
    floor: 2,
    area: 35,
    capacity: 3,
    price: 2600000,
    deposit: 1000000,
    status: RoomStatus.OCCUPIED,
    isOverdue: false,
    paymentDate: "2026-05-05",
    description: "Lầu 2 yên tĩnh",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const fmt = (n: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    n,
  );

// ─── Main Component ─────────────────────────────────────────────────────────
export const RoomManagementPage: React.FC = () => {
  const [data, setData] = useState<Room[]>(MOCK_ROOMS);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [now, setNow] = useState(dayjs());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [utility, setUtility] = useState<UtilityReading>({
    month: dayjs().subtract(1, "month"),
    electricOld: 1250,
    electricNew: null,
    waterOld: 450,
    waterNew: null,
  });

  const [extraFee, setExtraFee] = useState<number>(0);
  const [extraFeeReason, setExtraFeeReason] = useState<string>("");
  const [previousDebt, setPreviousDebt] = useState<number>(0);
  const [internalNote, setInternalNote] = useState<string>("");

  const [activeServiceIds, setActiveServiceIds] = useState<string[]>([
    "wifi",
    "trash",
  ]);

  const stats = useMemo(
    () => ({
      total: data.length,
      available: data.filter((r) => r.status === RoomStatus.AVAILABLE).length,
      occupied: data.filter((r) => r.status === RoomStatus.OCCUPIED).length,
      maintenance: data.filter((r) => r.status === RoomStatus.MAINTENANCE)
        .length,
      unpaid: data.filter((r) => (r as any).isOverdue).length,
    }),
    [data],
  );

  // ─── Calculations ─────────────────────────────────────────────────────────
  const electricUsage = Math.max(
    0,
    (utility.electricNew ?? (utility.electricOld || 0)) -
      (utility.electricOld ?? 0),
  );
  const electricAmount = electricUsage * ELECTRIC_PRICE;
  const waterAmount = WATER_PRICE; // Cố định

  const extraServicesAmount = useMemo(() => {
    return activeServiceIds.reduce((sum, id) => {
      const s = EXTRA_SERVICES_LIST.find((x) => x.id === id);
      return sum + (s?.price || 0);
    }, 0);
  }, [activeServiceIds]);

  const totalAmount =
    (selectedRoom?.price || 0) +
    electricAmount +
    waterAmount +
    extraServicesAmount +
    extraFee +
    previousDebt;

  const handleRoomClick = (room: Room) => {
    setSelectedRoom(room);
    setUtility({
      month: dayjs(),
      electricOld: 1250, // Mocking last month's final index
      electricNew: null,
      waterOld: 450,
      waterNew: null,
    });
    setExtraFee(0);
    setExtraFeeReason("");
    setPreviousDebt(0);
    setInternalNote("");
    setActiveServiceIds(["wifi", "trash"]);
    setIsModalOpen(true);
  };

  const handleConfirmPayment = () => {
    if (!selectedRoom) return;
    const updatedData = data.map((r) =>
      r.id === selectedRoom.id ? { ...r, isOverdue: false } : r,
    );
    setData(updatedData);
    message.success(
      `Đã xác nhận thanh toán thành công cho phòng ${selectedRoom.name}`,
    );
    closeModal();
  };

  const handleSendNotification = () => {
    message.success(
      `Đã gửi thông báo nhắc đóng tiền tới khách hàng ${MOCK_TENANTS[selectedRoom?.id]?.name}`,
    );
  };

  const handleSendInvoice = (e: React.MouseEvent, room: any) => {
    e.stopPropagation();
    message.loading({ content: `Đang gửi hóa đơn...`, key: "sendInvoice" });
    setTimeout(() => {
      message.success({
        content: `Đã gửi hóa đơn tới ${MOCK_TENANTS[room.id]?.name}`,
        key: "sendInvoice",
      });
    }, 1000);
  };

  const handleAddService = (id: string) => {
    if (!activeServiceIds.includes(id)) {
      setActiveServiceIds([...activeServiceIds, id]);
    }
  };

  const handleRemoveService = (id: string) => {
    setActiveServiceIds(activeServiceIds.filter((x) => x.id !== id));
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRoom(null);
  };

  // ─── Actions ──────────────────────────────────────────────────────────────
  const handlePrint = () => {
    message.info("Đang chuẩn bị bản in...");
    // Existing logic...
  };

  const handleExportExcel = () => {
    message.info("Đang xuất file excel...");
    // Existing logic...
  };

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const filteredRooms = useMemo(() => {
    return data.filter((room) => {
      const matchSearch =
        room.roomNumber.toString().includes(searchQuery) ||
        MOCK_TENANTS[room.id]?.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchStatus =
        filterStatus === "ALL" ||
        (filterStatus === "OVERDUE"
          ? (room as any).isOverdue
          : room.status === filterStatus);
      return matchSearch && matchStatus;
    });
  }, [data, searchQuery, filterStatus]);

  const roomsByFloor = useMemo(() => {
    const g: Record<number, Room[]> = {};
    filteredRooms.forEach((r) => {
      if (!g[r.floor]) g[r.floor] = [];
      g[r.floor].push(r);
    });
    return g;
  }, [filteredRooms]);

  const billRows = useMemo(() => {
    if (!selectedRoom) return [];
    const base = [
      {
        key: "rent",
        item: "Tiền phòng",
        detail: "1 tháng",
        amount: selectedRoom.price,
        isFixed: true,
      },
      {
        key: "elec",
        item: "Tiền điện",
        detail: `${electricUsage} kWh × ${fmt(ELECTRIC_PRICE)}`,
        amount: electricAmount,
        isFixed: true,
      },
      {
        key: "water",
        item: "Tiền nước",
        detail: "Cố định/tháng",
        amount: waterAmount,
        isFixed: true,
      },
    ];
    const extras = activeServiceIds.map((id) => {
      const s = EXTRA_SERVICES_LIST.find((x) => x.id === id);
      return {
        key: id,
        item: s?.name || "",
        detail: s?.detail || "",
        amount: s?.price || 0,
        isFixed: false,
      };
    });
    const adjustments = [];
    if (extraFee > 0)
      adjustments.push({
        key: "extra",
        item: "Phí phát sinh",
        detail: extraFeeReason || "Lý do khác",
        amount: extraFee,
        isFixed: true,
      });
    if (previousDebt > 0)
      adjustments.push({
        key: "debt",
        item: "Nợ cũ",
        detail: "Kỳ trước",
        amount: previousDebt,
        isFixed: true,
      });
    return [...base, ...extras, ...adjustments];
  }, [
    selectedRoom,
    electricAmount,
    waterAmount,
    electricUsage,
    activeServiceIds,
    extraFee,
    extraFeeReason,
    previousDebt,
  ]);

  return (
    <div className="room-management-page p-6 max-w-[1600px] mx-auto animate-fade-in bg-slate-50/30 min-h-screen">
      {/* Header Dashboard */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <Title level={2} className="!mb-1 font-black text-slate-800">
            Bảng điều khiển phòng
          </Title>
          <div className="flex items-center gap-2 text-slate-500">
            <CalendarOutlined />
            <span>{now.format("dddd, DD/MM/YYYY")}</span>
            <Divider type="vertical" />
            <span className="font-mono font-bold text-indigo-600">
              {now.format("HH:mm:ss")}
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <Card
            bodyStyle={{ padding: "8px 16px" }}
            className="rounded-xl shadow-sm border-slate-100"
          >
            <Text className="text-[10px] text-slate-400 font-bold uppercase block">
              Phòng chưa nộp tiền
            </Text>
            <Text strong className="text-rose-600 text-lg">
              {stats.unpaid} / {stats.occupied}
            </Text>
          </Card>
        </div>
      </div>

      {/* Filter Bar */}
      <Card
        className="mb-6 rounded-2xl shadow-sm border-slate-100"
        bodyStyle={{ padding: "16px" }}
      >
        <Row gutter={16} align="middle">
          <Col xs={24} md={8}>
            <Input
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Số phòng, tên khách thuê..."
              allowClear
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl h-10 border-slate-200"
            />
          </Col>
          <Col xs={24} md={16}>
            <div className="flex gap-2">
              <Button
                type={filterStatus === "ALL" ? "primary" : "default"}
                onClick={() => setFilterStatus("ALL")}
                className="rounded-lg font-bold"
              >
                Tất cả
              </Button>
              <Button
                type={filterStatus === "AVAILABLE" ? "primary" : "default"}
                onClick={() => setFilterStatus("AVAILABLE")}
                className="rounded-lg font-bold"
              >
                Trống ({stats.available})
              </Button>
              <Button
                type={filterStatus === "OCCUPIED" ? "primary" : "default"}
                onClick={() => setFilterStatus("OCCUPIED")}
                className="rounded-lg font-bold"
              >
                Đang thuê ({stats.occupied})
              </Button>
              <Button
                type={filterStatus === "OVERDUE" ? "primary" : "danger"}
                onClick={() => setFilterStatus("OVERDUE")}
                className={`rounded-lg font-bold ${filterStatus === "OVERDUE" ? "" : "text-rose-500 border-rose-100 bg-rose-50"}`}
              >
                Chưa đóng tiền ({stats.unpaid})
              </Button>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Room Grid */}
      <Spin spinning={false}>
        {Object.keys(roomsByFloor)
          .map(Number)
          .sort()
          .map((floor) => (
            <div key={floor} className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm">
                  T{floor}
                </div>
                <h3 className="text-lg font-black text-slate-700 m-0">
                  Tầng {floor}
                </h3>
                <div className="h-px bg-slate-200 flex-1" />
              </div>
              <Row gutter={[16, 16]}>
                {roomsByFloor[floor].map((room: any) => {
                  const isOcc = room.status === RoomStatus.OCCUPIED;
                  const isOverdue = room.isOverdue && isOcc;
                  return (
                    <Col xs={12} sm={8} md={6} lg={4} key={room.id}>
                      <div
                        onClick={() => handleRoomClick(room)}
                        className={`group relative cursor-pointer rounded-2xl border-[3px] p-4 transition-all hover:shadow-xl flex flex-col justify-between h-[170px] ${
                          isOverdue
                            ? "border-rose-500 bg-rose-50 shadow-lg shadow-rose-100 animate-pulse-subtle"
                            : isOcc
                              ? "border-indigo-400 bg-indigo-50/30"
                              : room.status === RoomStatus.MAINTENANCE
                                ? "border-amber-400 bg-amber-50/30"
                                : "border-emerald-400 bg-white"
                        }`}
                      >
                        {isOverdue && (
                          <div className="absolute -top-3 -right-2 z-10">
                            <Tag
                              color="error"
                              className="rounded-full border-none px-2 py-0.5 font-black shadow-md flex items-center gap-1 animate-bounce text-[10px]"
                            >
                              <BellOutlined /> CHƯA ĐÓNG TIỀN
                            </Tag>
                          </div>
                        )}

                        <div>
                          <div className="flex justify-between items-start">
                            <Title level={4} className="!m-0 text-slate-800">
                              {room.roomNumber}
                            </Title>
                            <Tag
                              color={
                                isOcc
                                  ? "indigo"
                                  : room.status === RoomStatus.MAINTENANCE
                                    ? "warning"
                                    : "success"
                              }
                              className="rounded-lg text-[9px] px-1.5 m-0 uppercase font-black"
                            >
                              {isOcc
                                ? "Đang thuê"
                                : room.status === RoomStatus.MAINTENANCE
                                  ? "Bảo trì"
                                  : "Trống"}
                            </Tag>
                          </div>
                          <p className="m-0 text-xs text-slate-500 truncate mt-1">
                            {isOcc ? (
                              <>
                                <UserOutlined className="mr-1" />
                                {MOCK_TENANTS[room.id]?.name}
                              </>
                            ) : (
                              "Sẵn sàng đón khách"
                            )}
                          </p>
                        </div>

                        <div className="mt-auto pt-2 border-t border-slate-200/50 flex justify-between items-center">
                          <div>
                            <p className="m-0 text-[10px] text-slate-400 font-bold uppercase leading-none">
                              Giá thuê
                            </p>
                            <p className="m-0 text-sm font-black text-indigo-600">
                              {fmt(room.price)}
                            </p>
                          </div>
                          {isOcc && (
                            <div className="flex items-center gap-1">
                              <div className="text-right mr-2">
                                <p className="m-0 text-[9px] text-slate-400 font-bold uppercase">
                                  Hạn nộp
                                </p>
                                <p
                                  className={`m-0 text-[11px] font-black ${isOverdue ? "text-rose-600" : "text-slate-600"}`}
                                >
                                  {room.paymentDate
                                    ? dayjs(room.paymentDate).format("DD/MM")
                                    : "—"}
                                </p>
                              </div>
                              <Button
                                type="primary"
                                shape="circle"
                                icon={<MailOutlined />}
                                size="small"
                                onClick={(e) => handleSendInvoice(e, room)}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </div>
          ))}
      </Spin>

      {/* ─── MODAL ─────────────────────────────────────────────────────── */}
      <Modal
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={1200}
        centered
        className="room-modal"
        destroyOnClose
        title={
          <div className="flex justify-between items-center pr-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-lg">
                {selectedRoom?.roomNumber}
              </div>
              <Title level={3} className="!m-0 text-slate-800 font-black">
                Quản lý Phòng {selectedRoom?.name}
              </Title>
            </div>
            <div className="flex gap-2">
              <Button
                icon={<BellOutlined />}
                onClick={handleSendNotification}
                className="rounded-lg font-bold text-amber-600 border-amber-200"
              >
                Gửi thông báo
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={handlePrint}
                className="rounded-lg font-bold"
              >
                In phiếu
              </Button>
              <Button
                icon={<FileExcelOutlined />}
                onClick={handleExportExcel}
                className="rounded-lg font-bold"
              >
                Xuất Excel
              </Button>
            </div>
          </div>
        }
      >
        {selectedRoom && (
          <Tabs
            defaultActiveKey="1"
            className="custom-tabs"
            items={[
              {
                key: "1",
                label: (
                  <span className="px-4 font-bold">
                    <DollarOutlined /> Lập hóa đơn & Thu tiền
                  </span>
                ),
                children: (
                  <div className="pt-4 space-y-6">
                    <Row gutter={[20, 20]}>
                      {/* Left Column: Info & Notes */}
                      <Col span={10}>
                        <div className="space-y-4">
                          <Card
                            title={
                              <span className="text-xs font-black uppercase text-slate-500">
                                <InfoCircleOutlined /> Thông tin thuê chi tiết
                              </span>
                            }
                            className="rounded-2xl shadow-sm border-slate-100"
                          >
                            <Row gutter={[16, 12]}>
                              <Col span={12}>
                                <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                  Số phòng / Tầng
                                </Text>
                                <Text strong className="text-sm">
                                  {selectedRoom.roomNumber} — Tầng{" "}
                                  {selectedRoom.floor}
                                </Text>
                              </Col>
                              <Col span={12}>
                                <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                  Tiền cọc
                                </Text>
                                <Text
                                  strong
                                  className="text-sm text-emerald-600"
                                >
                                  {fmt(selectedRoom.deposit)}
                                </Text>
                              </Col>

                              <Col span={24}>
                                <Divider className="my-0 border-slate-100" />
                              </Col>

                              {MOCK_TENANTS[selectedRoom.id] ? (
                                <>
                                  <Col span={12}>
                                    <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                      Khách thuê chính
                                    </Text>
                                    <Text
                                      strong
                                      className="text-sm flex items-center gap-1"
                                    >
                                      <UserOutlined className="text-indigo-500" />{" "}
                                      {MOCK_TENANTS[selectedRoom.id].name}
                                    </Text>
                                  </Col>
                                  <Col span={12}>
                                    <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                      Số điện thoại
                                    </Text>
                                    <Text
                                      strong
                                      className="text-sm flex items-center gap-1"
                                    >
                                      <PhoneOutlined className="text-indigo-500" />{" "}
                                      {MOCK_TENANTS[selectedRoom.id].phone}
                                    </Text>
                                  </Col>
                                  <Col span={12}>
                                    <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                      Số CMND/CCCD
                                    </Text>
                                    <Text
                                      strong
                                      className="text-sm text-slate-600"
                                    >
                                      {MOCK_TENANTS[selectedRoom.id].idCard}
                                    </Text>
                                  </Col>
                                  <Col span={12}>
                                    <Text className="text-[10px] text-slate-400 block uppercase font-bold">
                                      Ngày dời vào
                                    </Text>
                                    <Text
                                      strong
                                      className="text-sm text-slate-600"
                                    >
                                      {dayjs(
                                        MOCK_TENANTS[selectedRoom.id]
                                          .moveInDate,
                                      ).format("DD/MM/YYYY")}
                                    </Text>
                                  </Col>
                                </>
                              ) : (
                                <Col span={24}>
                                  <Text className="italic text-slate-400">
                                    Chưa có thông tin khách thuê
                                  </Text>
                                </Col>
                              )}
                            </Row>
                          </Card>

                          <Card
                            title={
                              <span className="text-xs font-black uppercase text-slate-500">
                                <AppstoreOutlined /> Dịch vụ phòng
                              </span>
                            }
                            className="rounded-2xl shadow-sm border-slate-100"
                          >
                            <div className="space-y-3">
                              <div className="flex flex-wrap gap-2">
                                {activeServiceIds.map((id) => {
                                  const s = EXTRA_SERVICES_LIST.find(
                                    (x) => x.id === id,
                                  );
                                  return (
                                    <Tag
                                      key={id}
                                      closable
                                      onClose={() => handleRemoveService(id)}
                                      className="rounded-lg px-3 py-1 bg-indigo-50 border-indigo-100 text-indigo-600 font-bold flex items-center gap-1"
                                    >
                                      {s?.name}
                                    </Tag>
                                  );
                                })}
                              </div>
                              <Divider className="my-2" />
                              <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">
                                Thêm dịch vụ nhanh
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {EXTRA_SERVICES_LIST.filter(
                                  (s) => !activeServiceIds.includes(s.id),
                                ).map((s) => (
                                  <Button
                                    key={s.id}
                                    size="small"
                                    icon={<PlusOutlined />}
                                    onClick={() => handleAddService(s.id)}
                                    className="rounded-lg text-xs border-dashed border-slate-300 text-slate-500 hover:text-indigo-600"
                                  >
                                    {s.name}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </Card>

                          <Card
                            title={
                              <span className="text-xs font-black uppercase text-slate-500">
                                <EditOutlined /> Ghi chú nội bộ
                              </span>
                            }
                            className="rounded-2xl shadow-sm border-slate-100"
                          >
                            <TextArea
                              rows={3}
                              placeholder="Ghi chú về hư hỏng, yêu cầu khách thuê..."
                              value={internalNote}
                              onChange={(e) => setInternalNote(e.target.value)}
                              className="rounded-xl border-slate-200"
                            />
                          </Card>
                        </div>
                      </Col>

                      {/* Right Column: Billing Index */}
                      <Col span={14}>
                        <Card
                          title={
                            <span className="text-xs font-black uppercase text-slate-500">
                              <ThunderboltOutlined /> Chỉ số Điện & Tiền nước
                            </span>
                          }
                          className="rounded-2xl shadow-sm border-slate-100"
                        >
                          <Row gutter={[16, 16]}>
                            <Col span={24}>
                              <div className="flex items-center gap-2">
                                <DatePicker
                                  picker="month"
                                  value={utility.month}
                                  onChange={(v) =>
                                    v && setUtility((u) => ({ ...u, month: v }))
                                  }
                                  disabledDate={(c) =>
                                    c && c > dayjs().endOf("month")
                                  }
                                  className="flex-1 rounded-xl h-10 font-bold"
                                  format="[Kỳ thanh toán tháng] MM/YYYY"
                                />
                                <Button
                                  size="small"
                                  onClick={() =>
                                    setUtility((u) => ({
                                      ...u,
                                      month: dayjs().subtract(1, "month"),
                                    }))
                                  }
                                  className="rounded-lg text-[10px] font-bold"
                                >
                                  Tháng trước
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() =>
                                    setUtility((u) => ({
                                      ...u,
                                      month: dayjs(),
                                    }))
                                  }
                                  className="rounded-lg text-[10px] font-bold"
                                >
                                  Tháng này
                                </Button>
                              </div>
                            </Col>
                            <Col span={12}>
                              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 relative">
                                <Badge
                                  count={`Tháng trước: ${utility.electricOld}`}
                                  className="absolute -top-2 right-4"
                                  style={{ backgroundColor: "#f59e0b" }}
                                />
                                <Text className="text-[10px] text-amber-700 font-black uppercase mb-2 block">
                                  Chỉ số Điện (3.500đ/kWh)
                                </Text>
                                <div className="flex items-center gap-2">
                                  <InputNumber
                                    className="flex-1 rounded-lg"
                                    placeholder="Cũ"
                                    value={utility.electricOld}
                                    onChange={(v) =>
                                      setUtility((u) => ({
                                        ...u,
                                        electricOld: v,
                                      }))
                                    }
                                  />
                                  <ArrowRightOutlined className="text-amber-300" />
                                  <InputNumber
                                    className="flex-1 rounded-lg border-amber-300"
                                    placeholder="Mới"
                                    value={utility.electricNew}
                                    onChange={(v) =>
                                      setUtility((u) => ({
                                        ...u,
                                        electricNew: v,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                            </Col>
                            <Col span={12}>
                              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex flex-col justify-center h-full min-h-[90px]">
                                <Text className="text-[10px] text-blue-700 font-black uppercase mb-1 block">
                                  Tiền nước (Cố định)
                                </Text>
                                <div className="text-xl font-black text-blue-600">
                                  {fmt(WATER_PRICE)}
                                </div>
                                <Text className="text-[10px] text-blue-400">
                                  Tự động cộng vào hóa đơn
                                </Text>
                              </div>
                            </Col>
                            <Col span={12}>
                              <Text className="text-[10px] text-slate-400 font-black uppercase mb-1 block">
                                Phí phát sinh (VNĐ)
                              </Text>
                              <InputNumber
                                className="w-full rounded-xl h-10"
                                prefix={<DollarOutlined />}
                                placeholder="Nhập tiền"
                                value={extraFee}
                                onChange={(v) => setExtraFee(v || 0)}
                              />
                            </Col>
                            <Col span={12}>
                              <Text className="text-[10px] text-slate-400 font-black uppercase mb-1 block">
                                Nợ cũ (VNĐ)
                              </Text>
                              <InputNumber
                                className="w-full rounded-xl h-10"
                                prefix={<DollarOutlined />}
                                placeholder="Tiền nợ"
                                value={previousDebt}
                                onChange={(v) => setPreviousDebt(v || 0)}
                              />
                            </Col>
                          </Row>
                        </Card>
                      </Col>
                    </Row>

                    <Card
                      title={
                        <span className="text-xs font-black uppercase text-slate-500">
                          <FileTextOutlined /> Chi tiết hóa đơn tháng{" "}
                          {utility.month.format("MM/YYYY")}
                        </span>
                      }
                      className="rounded-2xl shadow-sm border-slate-100 overflow-hidden"
                      bodyStyle={{ padding: 0 }}
                    >
                      <Table
                        dataSource={billRows}
                        pagination={false}
                        size="middle"
                        columns={[
                          {
                            title: "Khoản thu",
                            dataIndex: "item",
                            key: "item",
                            render: (v) => <Text strong>{v}</Text>,
                          },
                          {
                            title: "Chi tiết",
                            dataIndex: "detail",
                            key: "detail",
                            render: (v) => (
                              <Text className="text-slate-400 text-xs">
                                {v}
                              </Text>
                            ),
                          },
                          {
                            title: "Thành tiền",
                            dataIndex: "amount",
                            key: "amount",
                            align: "right",
                            render: (v) => (
                              <Text strong className="text-indigo-600">
                                {fmt(v)}
                              </Text>
                            ),
                          },
                        ]}
                      />
                    </Card>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 flex justify-between items-center shadow-sm mt-6">
                      <div>
                        <Text className="text-slate-400 uppercase font-black tracking-widest text-[10px] block mb-1">
                          Tổng cộng hóa đơn kỳ này
                        </Text>
                        <div className="text-4xl font-black text-indigo-600 leading-none">
                          {fmt(totalAmount)}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          size="large"
                          className="rounded-xl font-bold px-6"
                        >
                          Lưu nháp
                        </Button>
                        <Button
                          type="primary"
                          size="large"
                          onClick={handlePrint}
                          className="rounded-xl font-bold px-8 bg-indigo-600"
                        >
                          Chốt & In hóa đơn
                        </Button>
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: "2",
                label: (
                  <span className="px-4 font-bold">
                    <HistoryOutlined /> Lịch sử thanh toán
                  </span>
                ),
                children: (
                  <div className="py-6">
                    <Table
                      dataSource={MOCK_BILL_HISTORY}
                      pagination={false}
                      columns={[
                        {
                          title: "Tháng thanh toán",
                          dataIndex: "month",
                          key: "month",
                          render: (v) => <Text strong>{v}</Text>,
                        },
                        { title: "Ngày thu", dataIndex: "date", key: "date" },
                        {
                          title: "Tổng tiền",
                          dataIndex: "total",
                          key: "total",
                          render: (v) => fmt(v),
                        },
                        {
                          title: "Trạng thái",
                          dataIndex: "status",
                          key: "status",
                          render: () => (
                            <Tag color="success">ĐÃ THANH TOÁN</Tag>
                          ),
                        },
                      ]}
                    />
                  </div>
                ),
              },
            ]}
          />
        )}
      </Modal>

      <style>{`
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        @keyframes fade-in { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-subtle { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
        .animate-pulse-subtle { animation: pulse-subtle 2s infinite ease-in-out; }
        .room-modal .ant-modal-content { border-radius: 2rem !important; padding: 24px !important; overflow: hidden; }
        .custom-tabs .ant-tabs-nav { margin-bottom: 0 !important; }
        .custom-tabs .ant-tabs-tab-active { background: #f8fafc; border-radius: 12px 12px 0 0; }
      `}</style>
    </div>
  );
};
