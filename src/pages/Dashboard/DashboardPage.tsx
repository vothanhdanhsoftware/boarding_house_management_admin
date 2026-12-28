import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileAddOutlined,
  PlusOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Flex,
  Row,
  Space,
  Typography,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";
import { auditLogApi } from "../../api/auditLog.api";
import { contractApi } from "../../api/contract.api";
import { invoiceApi } from "../../api/invoice.api";
import { roomApi } from "../../api/room.api";
import { requestNotificationPermission } from "../../firebase/firebase-notification";
import { ContractStatus, type Contract } from "../../types/contract";
import { RoomStatus, type Room } from "../../types/room";
import { InvoiceCreateModal } from "../Invoice/components/InvoiceCreateModal";
import { InvoiceDetailDrawer } from "../Invoice/components/InvoiceDetailDrawer";
import { balanceOf } from "../Invoice/invoice-format";
import {
  BillingActionCard,
  ContractAlertAndActivityCard,
  DashboardKpiCards,
  RevenueStructureChart,
  RevenueTrendChart,
  RoomOccupancyChart,
  UtilityAndFloorChart,
  type DashboardBillingStats,
  type DashboardRoomStats,
} from "./components";

dayjs.extend(relativeTime);
dayjs.locale("vi");

const { Title, Text } = Typography;

const EMPTY_ROOMS: Room[] = [];
const EMPTY_CONTRACTS: Contract[] = [];

export default function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedPeriod, setSelectedPeriod] = useState<Dayjs>(() => dayjs());
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const selectedYear = selectedPeriod.year();
  const selectedMonth = selectedPeriod.month() + 1;
  const periodLabel = `Kỳ ${selectedPeriod.format("MM/YYYY")}`;

  const roomsQuery = useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => {
      const res = await roomApi.getRooms({ page: 1, limit: 1000 });
      return Array.isArray(res) ? res : (res.data ?? []);
    },
    staleTime: 1000 * 60 * 3,
  });

  const contractsQuery = useQuery({
    queryKey: ["contracts", "dashboard"],
    queryFn: () => contractApi.getContracts({ page: 1, limit: 1000 }),
    staleTime: 1000 * 60 * 3,
  });

  const invoicesQuery = useQuery({
    queryKey: ["invoices", "dashboard", selectedYear],
    queryFn: () =>
      invoiceApi.list({
        page: 1,
        limit: 1000,
        billingYear: selectedYear,
      }),
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });

  const auditLogsQuery = useQuery({
    queryKey: ["audit-logs", "dashboard"],
    queryFn: () => auditLogApi.getAuditLogs({ page: 1, limit: 6 }),
    staleTime: 1000 * 60,
  });

  const rooms = roomsQuery.data ?? EMPTY_ROOMS;
  const contracts = useMemo(
    () => contractsQuery.data?.data ?? EMPTY_CONTRACTS,
    [contractsQuery.data],
  );
  const yearInvoices = useMemo(
    () => invoicesQuery.data?.data ?? [],
    [invoicesQuery.data],
  );
  const auditLogs = auditLogsQuery.data?.data ?? [];

  // 1. Room occupancy metrics
  const roomStats = useMemo<DashboardRoomStats>(() => {
    const total = rooms.length;
    const occupied = rooms.filter((r) => r.status === RoomStatus.OCCUPIED).length;
    const available = rooms.filter(
      (r) => r.status === RoomStatus.AVAILABLE,
    ).length;
    const maintenance = rooms.filter(
      (r) => r.status === RoomStatus.MAINTENANCE,
    ).length;
    const inactive = rooms.filter((r) => r.status === RoomStatus.INACTIVE).length;
    const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return {
      total,
      occupied,
      available,
      maintenance,
      inactive,
      occupancyRate,
    };
  }, [rooms]);

  // 2. Active contracts in selected period & billing metrics
  const periodBilling = useMemo(() => {
    const monthStart = selectedPeriod.startOf("month");
    const monthEnd = selectedPeriod.endOf("month");

    const activeContractsInPeriod = contracts.filter((c) => {
      if (c.status !== ContractStatus.ACTIVE) return false;
      const start = dayjs(c.startDate);
      const end = dayjs(c.endDate);
      return !start.isAfter(monthEnd) && !end.isBefore(monthStart);
    });

    const periodInvoices = yearInvoices.filter(
      (inv) =>
        inv.billingYear === selectedYear &&
        inv.billingMonth === selectedMonth &&
        inv.status !== "CANCELLED",
    );

    const billedRoomIds = new Set(periodInvoices.map((inv) => inv.roomId));

    const unbilledContracts = activeContractsInPeriod
      .filter((c) => !billedRoomIds.has(c.roomId))
      .map((c) => ({
        ...c,
        room: c.room ?? rooms.find((r) => r.id === c.roomId),
      }));

    const unpaidInvoices = periodInvoices
      .filter((inv) => inv.status !== "PAID" && balanceOf(inv) > 0)
      .sort((a, b) => {
        if (a.status === "OVERDUE" && b.status !== "OVERDUE") return -1;
        if (b.status === "OVERDUE" && a.status !== "OVERDUE") return 1;
        return balanceOf(b) - balanceOf(a);
      });

    const totalBilled = periodInvoices.reduce(
      (sum, inv) => sum + Number(inv.totalAmount),
      0,
    );
    const totalPaid = periodInvoices.reduce(
      (sum, inv) => sum + Number(inv.paidAmount),
      0,
    );
    const totalOutstanding = periodInvoices.reduce(
      (sum, inv) => sum + balanceOf(inv),
      0,
    );
    const collectionRate =
      totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;

    const stats: DashboardBillingStats = {
      totalBilled,
      totalPaid,
      totalOutstanding,
      collectionRate,
      billedRoomCount: billedRoomIds.size,
      activeRoomCount: activeContractsInPeriod.length,
      openInvoiceCount: unpaidInvoices.length,
      overdueCount: unpaidInvoices.filter((inv) => inv.status === "OVERDUE")
        .length,
    };

    return {
      stats,
      unpaidInvoices,
      unbilledContracts,
    };
  }, [contracts, rooms, selectedMonth, selectedPeriod, selectedYear, yearInvoices]);

  // 3. Contract alerts (Pending activation/signature + Expiring within 30 days)
  const contractAlerts = useMemo(() => {
    const pending = contracts
      .filter((c) => c.status === ContractStatus.PENDING)
      .map((c) => ({
        ...c,
        room: c.room ?? rooms.find((r) => r.id === c.roomId),
      }));

    const expiring = contracts
      .filter((c) => {
        if (c.status !== ContractStatus.ACTIVE) return false;
        const daysLeft = dayjs(c.endDate).endOf("day").diff(dayjs(), "day");
        return daysLeft >= 0 && daysLeft <= 30;
      })
      .map((c) => ({
        ...c,
        room: c.room ?? rooms.find((r) => r.id === c.roomId),
      }))
      .sort((a, b) => dayjs(a.endDate).diff(dayjs(b.endDate)));

    return { pending, expiring };
  }, [contracts, rooms]);

  const isRefreshing =
    (roomsQuery.isFetching && !roomsQuery.isLoading) ||
    (contractsQuery.isFetching && !contractsQuery.isLoading) ||
    (invoicesQuery.isFetching && !invoicesQuery.isLoading);

  const handleRefresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["rooms"] });
    void queryClient.invalidateQueries({ queryKey: ["contracts"] });
    void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    void queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
  };

  return (
    <div className="dashboard-page">
      <Flex vertical gap={16}>
        {/* Top Control Header */}
        <Card>
          <Flex align="center" justify="space-between" wrap gap={12}>
            <div>
              <Title level={4} style={{ margin: 0 }}>
                Tổng quan vận hành nhà trọ
              </Title>
              <Text type="secondary" className="mt-0.5 block text-xs sm:text-sm">
                <span className="capitalize">
                  {dayjs().format("dddd, DD/MM/YYYY")}
                </span>{" "}
                · Theo dõi công suất phòng, dòng tiền hóa đơn, điện nước và cảnh
                báo hợp đồng
              </Text>
            </div>

            <Space wrap>
              <DatePicker
                picker="month"
                format="MM/YYYY"
                allowClear={false}
                value={selectedPeriod}
                onChange={(val) => val && setSelectedPeriod(val)}
                style={{ width: 135 }}
              />
              <Button
                icon={<SyncOutlined />}
                loading={isRefreshing}
                onClick={handleRefresh}
              >
                Đồng bộ
              </Button>
              <Button
                icon={<FileAddOutlined />}
                onClick={() => navigate("/admin/contracts/create")}
              >
                Tạo hợp đồng
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setCreateInvoiceOpen(true)}
              >
                Lập hóa đơn
              </Button>
            </Space>
          </Flex>
        </Card>

        {/* Row 1: 4 Executive KPI Cards */}
        <DashboardKpiCards
          loading={
            roomsQuery.isLoading ||
            contractsQuery.isLoading ||
            invoicesQuery.isLoading
          }
          periodLabel={periodLabel}
          roomStats={roomStats}
          billingStats={periodBilling.stats}
          onNavigate={(path) => navigate(path)}
        />

        {/* Row 2: Financial ECharts (Revenue Trend + Source Structure) */}
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={16}>
            <RevenueTrendChart
              year={selectedYear}
              selectedMonth={selectedMonth}
              invoices={yearInvoices}
              loading={invoicesQuery.isLoading}
            />
          </Col>
          <Col xs={24} xl={8}>
            <RevenueStructureChart
              year={selectedYear}
              selectedMonth={selectedMonth}
              periodLabel={periodLabel}
              invoices={yearInvoices}
              loading={invoicesQuery.isLoading}
            />
          </Col>
        </Row>

        {/* Row 3: Operational ECharts (Room Occupancy + Electricity/Water & Floor Distribution) */}
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={8}>
            <RoomOccupancyChart
              roomStats={roomStats}
              loading={roomsQuery.isLoading}
              onNavigateRooms={() => navigate("/admin/rooms")}
            />
          </Col>
          <Col xs={24} xl={16}>
            <UtilityAndFloorChart
              year={selectedYear}
              invoices={yearInvoices}
              rooms={rooms}
              loading={invoicesQuery.isLoading || roomsQuery.isLoading}
            />
          </Col>
        </Row>

        {/* Row 4: Action Center (Unpaid/Unbilled Invoices + Contract Alerts & Recent Activity) */}
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={14}>
            <BillingActionCard
              loading={invoicesQuery.isLoading || contractsQuery.isLoading}
              periodLabel={periodLabel}
              unpaidInvoices={periodBilling.unpaidInvoices}
              unbilledContracts={periodBilling.unbilledContracts}
              onOpenInvoice={(id) => setSelectedInvoiceId(id)}
              onCreateInvoice={() => setCreateInvoiceOpen(true)}
              onNavigateInvoices={() => navigate("/admin/invoices")}
            />
          </Col>
          <Col xs={24} xl={10}>
            <ContractAlertAndActivityCard
              loadingContracts={contractsQuery.isLoading}
              loadingLogs={auditLogsQuery.isLoading}
              pendingContracts={contractAlerts.pending}
              expiringContracts={contractAlerts.expiring}
              auditLogs={auditLogs}
              onViewContract={(id) => navigate(`/admin/contracts/${id}`)}
              onNavigate={(path) => navigate(path)}
            />
          </Col>
        </Row>
      </Flex>

      {/* Quick Create Invoice Modal right from Dashboard */}
      {createInvoiceOpen && (
        <InvoiceCreateModal
          period={selectedPeriod}
          onClose={() => setCreateInvoiceOpen(false)}
          onCreated={(id, createdPeriod) => {
            setCreateInvoiceOpen(false);
            setSelectedPeriod(createdPeriod);
            void queryClient.invalidateQueries({ queryKey: ["invoices"] });
            setSelectedInvoiceId(id);
          }}
        />
      )}

      {/* Quick View & Collect Cash Payment Drawer right from Dashboard */}
      {selectedInvoiceId !== null && (
        <InvoiceDetailDrawer
          key={selectedInvoiceId}
          invoiceId={selectedInvoiceId}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}
    </div>
  );
}
