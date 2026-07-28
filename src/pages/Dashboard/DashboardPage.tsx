import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  HomeOutlined,
  TeamOutlined,
  FileTextOutlined,
  ToolOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  RiseOutlined,
  CalendarOutlined,
  DollarOutlined,
  UserOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Card,
  Col,
  DatePicker,
  Progress,
  Row,
  Skeleton,
  Tag,
  Tooltip,
} from "antd";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";
import { roomApi } from "../../api/room.api";
import { tenantApi } from "../../api/tenant.api";
import { contractApi } from "../../api/contract.api";
import type { Room } from "../../types/room";
import { RoomStatus } from "../../types/room";
import type { Contract } from "../../types/contract";
import { ContractStatus } from "../../types/contract";
import type { Tenant } from "../../types/tenant";
import { requestNotificationPermission } from "../../firebase/firebase-notification";

dayjs.extend(relativeTime);
dayjs.locale("vi");

// ─── helpers ────────────────────────────────────────────────────────────────
const vnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    n,
  );

// ─── Stat Card ───────────────────────────────────────────────────────────────
interface StatCardProps {
  title: string;
  value: number | string;
  sub?: string;
  icon: React.ReactNode;
  gradient: string;
  loading?: boolean;
  badge?: string;
  badgeColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  sub,
  icon,
  gradient,
  loading,
  badge,
  badgeColor,
}) => (
  <div
    style={{
      background: gradient,
      borderRadius: 20,
      padding: "24px 28px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
      position: "relative",
      overflow: "hidden",
      height: "100%",
      minHeight: 140,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      transition: "transform 0.2s, box-shadow 0.2s",
      cursor: "default",
    }}
    className="stat-card-hover"
  >
    {/* Decorative circle */}
    <div
      style={{
        position: "absolute",
        right: -20,
        top: -20,
        width: 110,
        height: 110,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.12)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 20,
        bottom: -30,
        width: 70,
        height: 70,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.08)",
      }}
    />

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <div>
        <p
          style={{
            color: "rgba(255,255,255,0.85)",
            fontSize: 13,
            fontWeight: 600,
            margin: 0,
            letterSpacing: 0.5,
          }}
        >
          {title}
        </p>
        {badge && (
          <Tag
            style={{
              marginTop: 6,
              borderRadius: 20,
              fontSize: 11,
              background: badgeColor || "rgba(255,255,255,0.25)",
              border: "none",
              color: "#fff",
            }}
          >
            {badge}
          </Tag>
        )}
      </div>
      <div
        style={{
          background: "rgba(255,255,255,0.2)",
          borderRadius: 14,
          width: 48,
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
    </div>

    {loading ? (
      <Skeleton.Input
        active
        size="small"
        style={{ width: 80, marginTop: 12 }}
      />
    ) : (
      <div style={{ marginTop: 12 }}>
        <span
          style={{
            fontSize: 32,
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1,
          }}
        >
          {value}
        </span>
        {sub && (
          <p
            style={{
              color: "rgba(255,255,255,0.75)",
              fontSize: 12,
              margin: "4px 0 0",
            }}
          >
            {sub}
          </p>
        )}
      </div>
    )}
  </div>
);

// ─── Room Status Bar ──────────────────────────────────────────────────────────
const ROOM_STATUS_CFG = {
  [RoomStatus.AVAILABLE]: {
    label: "Còn trống",
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    icon: <CheckCircleOutlined />,
  },
  [RoomStatus.OCCUPIED]: {
    label: "Đang thuê",
    color: "#6366f1",
    bg: "rgba(99,102,241,0.12)",
    icon: <HomeOutlined />,
  },
  [RoomStatus.MAINTENANCE]: {
    label: "Bảo trì",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    icon: <ToolOutlined />,
  },
  [RoomStatus.INACTIVE]: {
    label: "Ngừng KD",
    color: "#94a3b8",
    bg: "rgba(148,163,184,0.12)",
    icon: <CloseCircleOutlined />,
  },
};

const CONTRACT_STATUS_CFG: Record<string, { label: string; color: string }> = {
  [ContractStatus.ACTIVE]: { label: "Đang hiệu lực", color: "#10b981" },
  [ContractStatus.PENDING]: { label: "Chờ xác nhận", color: "#f59e0b" },
  [ContractStatus.DRAFT]: { label: "Nháp", color: "#94a3b8" },
  [ContractStatus.EXPIRED]: { label: "Hết hạn", color: "#ef4444" },
  [ContractStatus.TERMINATED]: { label: "Đã hủy", color: "#64748b" },
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  useEffect(() => {
    requestNotificationPermission();
  }, []);
  // Fetch rooms
  const { data: roomData, isLoading: loadingRooms } = useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => {
      const res = await roomApi.getRooms();
      return res.data ?? res;
    },
    staleTime: 1000 * 60 * 5,
  });

  // Fetch tenants
  const { data: tenantData, isLoading: loadingTenants } = useQuery({
    queryKey: ["tenants", { page: 1, limit: 999 }],
    queryFn: async () => {
      const res = await tenantApi.getTenants({ page: 1, limit: 999 });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  // Fetch contracts
  const { data: contractData, isLoading: loadingContracts } = useQuery({
    queryKey: ["contracts", { page: 1, limit: 999 }],
    queryFn: async () => {
      const res = await contractApi.getContracts({ page: 1, limit: 999 });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const rooms: Room[] = roomData ?? [];
  const tenants: Tenant[] =
    (tenantData as any)?.data ?? (tenantData as any)?.items ?? [];
  const contracts: Contract[] =
    (contractData as any)?.data ?? (contractData as any)?.items ?? [];

  // ── Room stats ──
  const roomStats = useMemo(() => {
    const total = rooms.length;
    const available = rooms.filter(
      (r) => r.status === RoomStatus.AVAILABLE,
    ).length;
    const occupied = rooms.filter(
      (r) => r.status === RoomStatus.OCCUPIED,
    ).length;
    const maintenance = rooms.filter(
      (r) => r.status === RoomStatus.MAINTENANCE,
    ).length;
    const inactive = rooms.filter(
      (r) => r.status === RoomStatus.INACTIVE,
    ).length;
    const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { total, available, occupied, maintenance, inactive, occupancyRate };
  }, [rooms]);

  // ── Contract stats ──
  const contractStats = useMemo(() => {
    const active = contracts.filter(
      (c) => c.status === ContractStatus.ACTIVE,
    ).length;
    const pending = contracts.filter(
      (c) => c.status === ContractStatus.PENDING,
    ).length;
    const expiringSoon = contracts.filter((c) => {
      if (c.status !== ContractStatus.ACTIVE) return false;
      const daysLeft = dayjs(c.endDate).diff(dayjs(), "day");
      return daysLeft >= 0 && daysLeft <= 30;
    });
    const totalRevenue = contracts
      .filter((c) => c.status === ContractStatus.ACTIVE)
      .reduce((sum, c) => sum + (c.monthlyRent ?? 0), 0);
    return { active, pending, expiringSoon, totalRevenue };
  }, [contracts]);

  // ── Tenant stats ──
  const tenantStats = useMemo(() => {
    const active = tenants.filter((t) => t.status === "ACTIVE").length;
    return { total: tenants.length, active };
  }, [tenants]);

  // ── Recent contracts ──
  const recentContracts = useMemo(
    () =>
      [...contracts]
        .sort((a, b) => dayjs(b.createdAt).diff(dayjs(a.createdAt)))
        .slice(0, 6),
    [contracts],
  );

  // ── Expiring contracts ──
  const expiringContracts = useMemo(
    () =>
      contractStats.expiringSoon
        .sort((a: Contract, b: Contract) =>
          dayjs(a.endDate).diff(dayjs(b.endDate)),
        )
        .slice(0, 5),
    [contractStats.expiringSoon],
  );

  // ── Payment tracking: rooms unpaid for selected month ──
  const [selectedMonth, setSelectedMonth] = useState(dayjs());

  const unpaidRoomsData = useMemo(() => {
    const monthStart = selectedMonth.startOf("month");
    const monthEnd = selectedMonth.endOf("month");

    // Find contracts that are ACTIVE and overlap with the selected month
    const activeContractsInMonth = contracts.filter((c) => {
      if (c.status !== ContractStatus.ACTIVE) return false;
      const start = dayjs(c.startDate);
      const end = dayjs(c.endDate);
      // Contract overlaps with selected month
      return start.isBefore(monthEnd) && end.isAfter(monthStart);
    });

    // Map to room info
    return activeContractsInMonth
      .map((c) => {
        const room = rooms.find((r) => r.id === c.roomId);
        return {
          contract: c,
          room,
          roomName: room?.name ?? room?.roomCode ?? `Phòng #${c.roomId}`,
          tenantName: c.tenant?.fullName ?? `Khách #${c.tenantId}`,
          tenantPhone: c.tenant?.phone ?? "",
          monthlyRent: c.monthlyRent ?? 0,
          paymentDueDay: c.paymentDueDay ?? 5,
          dueDate: selectedMonth.date(c.paymentDueDay ?? 5),
          isOverdue:
            dayjs().isAfter(selectedMonth.date(c.paymentDueDay ?? 5)) &&
            selectedMonth.isSame(dayjs(), "month"),
        };
      })
      .sort((a, b) => a.paymentDueDay - b.paymentDueDay);
  }, [contracts, rooms, selectedMonth]);

  const loading = loadingRooms || loadingTenants || loadingContracts;

  return (
    <div
      style={{
        padding: "0 4px",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 4,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: "#fff",
              boxShadow: "0 4px 12px rgba(99,102,241,0.35)",
            }}
          >
            <HomeOutlined />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 800,
                color: "#1e293b",
                letterSpacing: -0.5,
              }}
            >
              Tổng Quan Hệ Thống
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>
              {dayjs().format("dddd, DD/MM/YYYY")} • Cập nhật lúc{" "}
              {dayjs().format("HH:mm")}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Tổng số phòng"
            value={roomStats.total}
            sub={`${roomStats.available} phòng đang trống`}
            icon={<HomeOutlined />}
            gradient="linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
            loading={loadingRooms}
            badge={`${roomStats.occupancyRate}% lấp đầy`}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Khách thuê"
            value={tenantStats.active}
            sub={`${tenantStats.total} khách tổng cộng`}
            icon={<TeamOutlined />}
            gradient="linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)"
            loading={loadingTenants}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Hợp đồng đang hiệu lực"
            value={contractStats.active}
            sub={`${contractStats.pending} chờ xác nhận`}
            icon={<FileTextOutlined />}
            gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
            loading={loadingContracts}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Doanh thu tháng (ước tính)"
            value={loading ? "..." : vnd(contractStats.totalRevenue)}
            sub="Tổng tiền thuê hợp đồng đang hiệu lực"
            icon={<DollarOutlined />}
            gradient="linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)"
            loading={loadingContracts}
          />
        </Col>
      </Row>

      {/* ── Middle Row: Room Status + Occupancy ── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* Room Status Overview */}
        <Col xs={24} lg={14}>
          <Card
            title={
              <span style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>
                <HomeOutlined style={{ marginRight: 8, color: "#6366f1" }} />
                Trạng thái phòng
              </span>
            }
            style={{
              borderRadius: 20,
              border: "none",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
              height: "100%",
            }}
            styles={{ body: { padding: "16px 24px" } }}
            extra={
              <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
                Tổng: {roomStats.total} phòng
              </span>
            }
          >
            {loading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : (
              <>
                {/* Summary bar */}
                <div
                  style={{
                    display: "flex",
                    gap: 4,
                    height: 8,
                    borderRadius: 99,
                    overflow: "hidden",
                    marginBottom: 20,
                  }}
                >
                  {roomStats.occupied > 0 && (
                    <Tooltip title={`Đang thuê: ${roomStats.occupied}`}>
                      <div
                        style={{
                          flex: roomStats.occupied,
                          background: "#6366f1",
                          borderRadius: 99,
                        }}
                      />
                    </Tooltip>
                  )}
                  {roomStats.available > 0 && (
                    <Tooltip title={`Còn trống: ${roomStats.available}`}>
                      <div
                        style={{
                          flex: roomStats.available,
                          background: "#10b981",
                          borderRadius: 99,
                        }}
                      />
                    </Tooltip>
                  )}
                  {roomStats.maintenance > 0 && (
                    <Tooltip title={`Bảo trì: ${roomStats.maintenance}`}>
                      <div
                        style={{
                          flex: roomStats.maintenance,
                          background: "#f59e0b",
                          borderRadius: 99,
                        }}
                      />
                    </Tooltip>
                  )}
                  {roomStats.inactive > 0 && (
                    <Tooltip title={`Ngừng KD: ${roomStats.inactive}`}>
                      <div
                        style={{
                          flex: roomStats.inactive,
                          background: "#e2e8f0",
                          borderRadius: 99,
                        }}
                      />
                    </Tooltip>
                  )}
                </div>

                {/* Status grid */}
                <Row gutter={[12, 12]}>
                  {(Object.keys(ROOM_STATUS_CFG) as RoomStatus[]).map(
                    (status) => {
                      const cfg = ROOM_STATUS_CFG[status];
                      const count = rooms.filter(
                        (r) => r.status === status,
                      ).length;
                      const pct =
                        roomStats.total > 0
                          ? Math.round((count / roomStats.total) * 100)
                          : 0;
                      return (
                        <Col xs={12} key={status}>
                          <div
                            style={{
                              background: cfg.bg,
                              borderRadius: 16,
                              padding: "14px 16px",
                              display: "flex",
                              flexDirection: "column",
                              gap: 6,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 7,
                                }}
                              >
                                <span
                                  style={{ color: cfg.color, fontSize: 15 }}
                                >
                                  {cfg.icon}
                                </span>
                                <span
                                  style={{
                                    fontSize: 12,
                                    color: "#64748b",
                                    fontWeight: 600,
                                  }}
                                >
                                  {cfg.label}
                                </span>
                              </div>
                              <span
                                style={{
                                  fontWeight: 800,
                                  fontSize: 20,
                                  color: cfg.color,
                                }}
                              >
                                {count}
                              </span>
                            </div>
                            <Progress
                              percent={pct}
                              showInfo={false}
                              strokeColor={cfg.color}
                              trailColor="rgba(0,0,0,0.06)"
                              strokeWidth={4}
                            />
                            <span style={{ fontSize: 11, color: "#94a3b8" }}>
                              {pct}% tổng phòng
                            </span>
                          </div>
                        </Col>
                      );
                    },
                  )}
                </Row>
              </>
            )}
          </Card>
        </Col>

        {/* Occupancy + Expiring contracts */}
        <Col xs={24} lg={10}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              height: "100%",
            }}
          >
            {/* Occupancy ring */}
            <Card
              style={{
                borderRadius: 20,
                border: "none",
                boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
                flex: 1,
              }}
              styles={{ body: { padding: "20px 24px" } }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Progress
                    type="circle"
                    percent={roomStats.occupancyRate}
                    size={110}
                    strokeColor={{ "0%": "#6366f1", "100%": "#8b5cf6" }}
                    trailColor="#f1f5f9"
                    strokeWidth={9}
                    format={(p) => (
                      <div style={{ textAlign: "center" }}>
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 800,
                            color: "#1e293b",
                          }}
                        >
                          {p}%
                        </div>
                        <div style={{ fontSize: 10, color: "#94a3b8" }}>
                          Lấp đầy
                        </div>
                      </div>
                    )}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      fontSize: 15,
                      color: "#1e293b",
                    }}
                  >
                    Tỷ lệ lấp đầy
                  </p>
                  <p
                    style={{
                      margin: "4px 0 12px",
                      fontSize: 12,
                      color: "#94a3b8",
                    }}
                  >
                    {roomStats.occupied}/{roomStats.total} phòng đang được thuê
                  </p>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 5 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#64748b" }}>🟢 Đang thuê</span>
                      <strong style={{ color: "#6366f1" }}>
                        {roomStats.occupied}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#64748b" }}>⚪ Còn trống</span>
                      <strong style={{ color: "#10b981" }}>
                        {roomStats.available}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#64748b" }}>🟡 Bảo trì</span>
                      <strong style={{ color: "#f59e0b" }}>
                        {roomStats.maintenance}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Alert: contracts expiring soon */}
            <Card
              style={{
                borderRadius: 20,
                border: "none",
                boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
                flex: 1,
              }}
              styles={{ body: { padding: "16px 20px" } }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <WarningOutlined style={{ color: "#f59e0b", fontSize: 16 }} />
                <span
                  style={{ fontWeight: 700, color: "#1e293b", fontSize: 14 }}
                >
                  Hợp đồng sắp hết hạn
                </span>
                {contractStats.expiringSoon.length > 0 && (
                  <Badge
                    count={contractStats.expiringSoon.length}
                    style={{ background: "#ef4444" }}
                  />
                )}
              </div>
              {loadingContracts ? (
                <Skeleton active paragraph={{ rows: 3 }} />
              ) : expiringContracts.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "12px 0",
                    color: "#94a3b8",
                    fontSize: 13,
                  }}
                >
                  <CheckCircleOutlined
                    style={{
                      fontSize: 24,
                      color: "#10b981",
                      display: "block",
                      marginBottom: 4,
                    }}
                  />
                  Không có hợp đồng sắp hết hạn
                </div>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {expiringContracts.map((c: Contract) => {
                    const daysLeft = dayjs(c.endDate).diff(dayjs(), "day");
                    const urgent = daysLeft <= 7;
                    return (
                      <div
                        key={c.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "8px 12px",
                          borderRadius: 12,
                          background: urgent
                            ? "rgba(239,68,68,0.07)"
                            : "rgba(245,158,11,0.07)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <FileTextOutlined
                            style={{ color: urgent ? "#ef4444" : "#f59e0b" }}
                          />
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: 12,
                                color: "#1e293b",
                              }}
                            >
                              {c.contractNumber}
                            </div>
                            <div style={{ fontSize: 11, color: "#94a3b8" }}>
                              {c.room?.name ?? `Phòng #${c.roomId}`}
                            </div>
                          </div>
                        </div>
                        <Tag
                          color={urgent ? "error" : "warning"}
                          style={{ borderRadius: 99, fontSize: 11, margin: 0 }}
                        >
                          {daysLeft === 0 ? "Hôm nay" : `${daysLeft} ngày`}
                        </Tag>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </Col>
      </Row>

      {/* ── Bottom Row: Recent Contracts + Recent Tenants ── */}
      <Row gutter={[16, 16]}>
        {/* Recent contracts */}
        <Col xs={24} lg={14}>
          <Card
            title={
              <span style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>
                <ClockCircleOutlined
                  style={{ marginRight: 8, color: "#6366f1" }}
                />
                Hợp đồng gần đây
              </span>
            }
            style={{
              borderRadius: 20,
              border: "none",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
            }}
            styles={{ body: { padding: "8px 0" } }}
            extra={
              <span style={{ fontSize: 12, color: "#94a3b8" }}>6 mới nhất</span>
            }
          >
            {loadingContracts ? (
              <div style={{ padding: "0 24px 16px" }}>
                <Skeleton active paragraph={{ rows: 5 }} />
              </div>
            ) : recentContracts.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 0",
                  color: "#94a3b8",
                  fontSize: 13,
                }}
              >
                Chưa có hợp đồng nào
              </div>
            ) : (
              <div>
                {recentContracts.map((c: Contract, idx: number) => {
                  const cfg = CONTRACT_STATUS_CFG[c.status] ?? {
                    label: c.status,
                    color: "#94a3b8",
                  };
                  return (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "12px 24px",
                        borderBottom:
                          idx < recentContracts.length - 1
                            ? "1px solid #f1f5f9"
                            : "none",
                        gap: 14,
                        transition: "background 0.15s",
                      }}
                      className="contract-row-hover"
                    >
                      {/* Avatar */}
                      <Avatar
                        style={{
                          background:
                            "linear-gradient(135deg, #6366f1, #8b5cf6)",
                          flexShrink: 0,
                          fontSize: 13,
                        }}
                        size={38}
                      >
                        {(c.tenant?.fullName ?? "?").charAt(0).toUpperCase()}
                      </Avatar>

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "#1e293b",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {c.tenant?.fullName ?? `Khách thuê #${c.tenantId}`}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#94a3b8",
                            display: "flex",
                            gap: 6,
                            marginTop: 2,
                          }}
                        >
                          <span>
                            <HomeOutlined style={{ marginRight: 3 }} />
                            {c.room?.name ?? `Phòng #${c.roomId}`}
                          </span>
                          <span>•</span>
                          <span>
                            <CalendarOutlined style={{ marginRight: 3 }} />
                            {dayjs(c.startDate).format("DD/MM/YYYY")} →{" "}
                            {dayjs(c.endDate).format("DD/MM/YYYY")}
                          </span>
                        </div>
                      </div>

                      {/* Right side */}
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "#059669",
                          }}
                        >
                          {vnd(c.monthlyRent ?? 0)}/tháng
                        </div>
                        <Tag
                          style={{
                            borderRadius: 99,
                            fontSize: 10,
                            fontWeight: 600,
                            border: "none",
                            background: `${cfg.color}18`,
                            color: cfg.color,
                            margin: "4px 0 0",
                          }}
                        >
                          {cfg.label}
                        </Tag>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        {/* Tenant stats + recently added tenants */}
        <Col xs={24} lg={10}>
          <Card
            title={
              <span style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>
                <UserOutlined style={{ marginRight: 8, color: "#0ea5e9" }} />
                Khách thuê mới nhất
              </span>
            }
            style={{
              borderRadius: 20,
              border: "none",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
              height: "100%",
            }}
            styles={{ body: { padding: "8px 0" } }}
            extra={
              <span style={{ fontSize: 12, color: "#94a3b8" }}>5 mới nhất</span>
            }
          >
            {loadingTenants ? (
              <div style={{ padding: "0 24px 16px" }}>
                <Skeleton active avatar paragraph={{ rows: 4 }} />
              </div>
            ) : tenants.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 0",
                  color: "#94a3b8",
                  fontSize: 13,
                }}
              >
                Chưa có khách thuê nào
              </div>
            ) : (
              <div>
                {[...tenants]
                  .sort((a, b) => dayjs(b.createdAt).diff(dayjs(a.createdAt)))
                  .slice(0, 5)
                  .map((t: Tenant, idx: number) => (
                    <div
                      key={t.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "12px 24px",
                        borderBottom: idx < 4 ? "1px solid #f1f5f9" : "none",
                      }}
                    >
                      <Avatar
                        src={t.avatarUrl}
                        style={{
                          background:
                            "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                          flexShrink: 0,
                          fontSize: 13,
                        }}
                        size={38}
                      >
                        {t.fullName.charAt(0).toUpperCase()}
                      </Avatar>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "#1e293b",
                          }}
                        >
                          {t.fullName}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          {t.phone} • {t.email}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <Tag
                          style={{
                            borderRadius: 99,
                            fontSize: 10,
                            fontWeight: 600,
                            border: "none",
                            background:
                              t.status === "ACTIVE"
                                ? "rgba(16,185,129,0.12)"
                                : "rgba(148,163,184,0.12)",
                            color:
                              t.status === "ACTIVE" ? "#10b981" : "#94a3b8",
                            margin: 0,
                          }}
                        >
                          {t.status === "ACTIVE" ? "Đang thuê" : "Không HĐ"}
                        </Tag>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#cbd5e1",
                            marginTop: 3,
                          }}
                        >
                          {dayjs(t.createdAt).fromNow()}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* ── Quick info cards row ── */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={8}>
          <div
            style={{
              borderRadius: 16,
              padding: "16px 20px",
              background:
                "linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.08) 100%)",
              border: "1px solid rgba(99,102,241,0.15)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              <RiseOutlined />
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                Phòng trống
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#6366f1" }}>
                {roomStats.available}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>
                Sẵn sàng cho thuê
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div
            style={{
              borderRadius: 16,
              padding: "16px 20px",
              background:
                "linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(5,150,105,0.08) 100%)",
              border: "1px solid rgba(16,185,129,0.15)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg, #10b981, #059669)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              <FileTextOutlined />
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                HĐ chờ xác nhận
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>
                {contractStats.pending}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Cần xử lý</div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div
            style={{
              borderRadius: 16,
              padding: "16px 20px",
              background:
                "linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(239,68,68,0.08) 100%)",
              border: "1px solid rgba(245,158,11,0.15)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              <WarningOutlined />
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                Sắp hết hạn (≤30 ngày)
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#f59e0b" }}>
                {contractStats.expiringSoon.length}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>
                Hợp đồng cần gia hạn
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* ── Payment Tracking: Rooms unpaid ── */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <span
                  style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}
                >
                  <ExclamationCircleOutlined
                    style={{ marginRight: 8, color: "#ef4444" }}
                  />
                  Phòng chưa thanh toán tiền phòng
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}
                  >
                    Lọc theo tháng:
                  </span>
                  <DatePicker
                    picker="month"
                    value={selectedMonth}
                    onChange={(val) => val && setSelectedMonth(val)}
                    format="MM/YYYY"
                    allowClear={false}
                    style={{
                      borderRadius: 12,
                      borderColor: "#e2e8f0",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                  />
                </div>
              </div>
            }
            style={{
              borderRadius: 20,
              border: "none",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
            }}
            styles={{ body: { padding: "0" } }}
          >
            {loading ? (
              <div style={{ padding: "16px 24px" }}>
                <Skeleton active paragraph={{ rows: 4 }} />
              </div>
            ) : unpaidRoomsData.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 0",
                  color: "#94a3b8",
                }}
              >
                <CheckCircleOutlined
                  style={{
                    fontSize: 36,
                    color: "#10b981",
                    display: "block",
                    marginBottom: 8,
                  }}
                />
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  Không có phòng nào cần thanh toán
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>
                  Tháng {selectedMonth.format("MM/YYYY")} không có hợp đồng đang
                  hiệu lực
                </div>
              </div>
            ) : (
              <>
                {/* Summary bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 24px",
                    background:
                      "linear-gradient(135deg, rgba(239,68,68,0.06) 0%, rgba(245,158,11,0.06) 100%)",
                    borderBottom: "1px solid #f1f5f9",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 99,
                          background: "#ef4444",
                        }}
                      />
                      <span style={{ fontSize: 12, color: "#64748b" }}>
                        <strong style={{ color: "#ef4444" }}>
                          {unpaidRoomsData.filter((r) => r.isOverdue).length}
                        </strong>{" "}
                        quá hạn
                      </span>
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 99,
                          background: "#f59e0b",
                        }}
                      />
                      <span style={{ fontSize: 12, color: "#64748b" }}>
                        <strong style={{ color: "#f59e0b" }}>
                          {unpaidRoomsData.filter((r) => !r.isOverdue).length}
                        </strong>{" "}
                        chưa đến hạn
                      </span>
                    </div>
                  </div>
                  <div
                    style={{ fontSize: 13, fontWeight: 700, color: "#ef4444" }}
                  >
                    Tổng cần thu:{" "}
                    {vnd(
                      unpaidRoomsData.reduce((s, r) => s + r.monthlyRent, 0),
                    )}
                  </div>
                </div>

                {/* Room grid */}
                <div style={{ padding: "16px 20px" }}>
                  <Row gutter={[12, 12]}>
                    {unpaidRoomsData.map((item, idx) => (
                      <Col xs={24} sm={12} md={8} lg={6} key={item.contract.id}>
                        <div
                          style={{
                            borderRadius: 16,
                            border: `1.5px solid ${item.isOverdue ? "rgba(239,68,68,0.3)" : "rgba(245,158,11,0.25)"}`,
                            background: item.isOverdue
                              ? "linear-gradient(135deg, rgba(239,68,68,0.04) 0%, rgba(239,68,68,0.08) 100%)"
                              : "linear-gradient(135deg, rgba(245,158,11,0.04) 0%, rgba(245,158,11,0.08) 100%)",
                            padding: "14px 16px",
                            transition: "transform 0.15s, box-shadow 0.15s",
                            cursor: "default",
                          }}
                          className="unpaid-card-hover"
                        >
                          {/* Header */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              marginBottom: 10,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                              }}
                            >
                              <Avatar
                                size={32}
                                style={{
                                  background: item.isOverdue
                                    ? "linear-gradient(135deg, #ef4444, #dc2626)"
                                    : "linear-gradient(135deg, #f59e0b, #d97706)",
                                  fontSize: 12,
                                  flexShrink: 0,
                                }}
                              >
                                {item.roomName
                                  .replace(/[^A-Za-z0-9]/g, "")
                                  .slice(0, 2)
                                  .toUpperCase() || idx + 1}
                              </Avatar>
                              <div>
                                <div
                                  style={{
                                    fontWeight: 700,
                                    fontSize: 13,
                                    color: "#1e293b",
                                  }}
                                >
                                  {item.roomName}
                                </div>
                                <div style={{ fontSize: 11, color: "#94a3b8" }}>
                                  HĐ: {item.contract.contractNumber}
                                </div>
                              </div>
                            </div>
                            <Tag
                              style={{
                                borderRadius: 99,
                                fontSize: 10,
                                fontWeight: 700,
                                border: "none",
                                margin: 0,
                                background: item.isOverdue
                                  ? "rgba(239,68,68,0.15)"
                                  : "rgba(245,158,11,0.15)",
                                color: item.isOverdue ? "#ef4444" : "#d97706",
                              }}
                            >
                              {item.isOverdue ? "Quá hạn" : "Chưa TT"}
                            </Tag>
                          </div>

                          {/* Tenant info */}
                          <div
                            style={{
                              fontSize: 12,
                              color: "#475569",
                              marginBottom: 6,
                            }}
                          >
                            <UserOutlined
                              style={{ marginRight: 4, color: "#94a3b8" }}
                            />
                            {item.tenantName}
                          </div>
                          {item.tenantPhone && (
                            <div
                              style={{
                                fontSize: 11,
                                color: "#94a3b8",
                                marginBottom: 8,
                              }}
                            >
                              📞 {item.tenantPhone}
                            </div>
                          )}

                          {/* Rent + Due */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-end",
                              borderTop: "1px solid rgba(0,0,0,0.06)",
                              paddingTop: 8,
                              marginTop: 4,
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  fontSize: 10,
                                  color: "#94a3b8",
                                  fontWeight: 600,
                                }}
                              >
                                TIỀN PHÒNG
                              </div>
                              <div
                                style={{
                                  fontSize: 15,
                                  fontWeight: 800,
                                  color: item.isOverdue ? "#ef4444" : "#d97706",
                                }}
                              >
                                {vnd(item.monthlyRent)}
                              </div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div
                                style={{
                                  fontSize: 10,
                                  color: "#94a3b8",
                                  fontWeight: 600,
                                }}
                              >
                                HẠN TT
                              </div>
                              <div
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: "#475569",
                                }}
                              >
                                {item.dueDate.format("DD/MM")}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
              </>
            )}
          </Card>
        </Col>
      </Row>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .stat-card-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 32px rgba(0,0,0,0.14) !important;
        }
        .contract-row-hover:hover {
          background: #f8fafc;
        }
        .ant-card-head {
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .unpaid-card-hover:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
}
