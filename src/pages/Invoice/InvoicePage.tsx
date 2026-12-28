import { useState } from "react";
import {
  keepPreviousData,
  useIsFetching,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Flex,
  Input,
  Row,
  Segmented,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import {
  BankOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DropboxOutlined,
  EyeOutlined,
  FileTextOutlined,
  HomeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SyncOutlined,
  ThunderboltOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import dayjs, { type Dayjs } from "dayjs";
import { invoiceApi } from "../../api/invoice.api";
import { Pagination } from "../../components/Pagination/Pagination";
import { useDebounce } from "../../hooks/useDebounce";
import { useIsMobile } from "../../hooks/useIsMobile";
import type { Invoice, InvoiceStatus } from "../../types/invoice";
import { InvoiceCreateModal } from "./components/InvoiceCreateModal";
import { InvoiceDetailDrawer } from "./components/InvoiceDetailDrawer";
import { SepayEventsPanel } from "./components/SepayEventsPanel";
import {
  balanceOf,
  errorMessage,
  formatDate,
  formatMoney,
  formatPeriod,
  formatQuantity,
  invoiceStatuses,
} from "./invoice-format";
import "./invoice.css";

const { Title, Text } = Typography;

function UtilityAmount({
  invoice,
  type,
}: {
  invoice: Invoice;
  type: "ELECTRICITY" | "WATER";
}) {
  const lines = invoice.services.filter(
    (service) => service.serviceType === type,
  );
  if (!lines.length) return <Text type="secondary">—</Text>;
  const amount = lines.reduce((sum, item) => sum + Number(item.amount), 0);
  const quantity = lines.reduce((sum, item) => sum + Number(item.quantity), 0);
  return (
    <div>
      <div className="font-medium text-slate-700 tabular-nums">
        {formatQuantity(quantity)} {type === "ELECTRICITY" ? "kWh" : "m³"}
      </div>
      <div className="text-xs text-slate-500 tabular-nums">
        {formatMoney(amount)}
      </div>
    </div>
  );
}

export const InvoicePage = () => {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"invoices" | "sepay">("invoices");
  const [period, setPeriod] = useState<Dayjs | null>(dayjs());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InvoiceStatus>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null,
  );
  const searchText = useDebounce(search.trim(), 400);

  const query = {
    page,
    limit,
    search: searchText || undefined,
    status,
    billingMonth: period ? period.month() + 1 : undefined,
    billingYear: period?.year(),
  };

  const invoices = useQuery({
    queryKey: ["invoices", "list", query],
    queryFn: () => invoiceApi.list(query),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    refetchInterval: tab === "invoices" ? 10000 : false,
  });

  const sepayFetching = useIsFetching({ queryKey: ["sepay-events"] });

  const data = invoices.data;
  const summary = data?.summary;

  const stats = [
    {
      key: "total",
      label: "Tổng hóa đơn",
      value: data?.total.toLocaleString("vi-VN"),
      icon: <FileTextOutlined />,
      color: "#1677ff",
      helper: period
        ? `Kỳ ${period.format("MM/YYYY")}`
        : "Hóa đơn theo bộ lọc hiện tại",
    },
    {
      key: "billed",
      label: "Tổng tiền lập hóa đơn",
      value: summary && formatMoney(summary.totalAmount),
      icon: <WalletOutlined />,
      color: "#6366f1",
      helper: "Tổng số tiền phải thu",
    },
    {
      key: "paid",
      label: "Đã thu",
      value: summary && formatMoney(summary.paidAmount),
      icon: <CheckCircleOutlined />,
      color: "#10b981",
      helper: "Tiền mặt và chuyển khoản",
    },
    {
      key: "outstanding",
      label: "Còn phải thu",
      value: summary && formatMoney(summary.outstandingAmount),
      icon: <ClockCircleOutlined />,
      color: "#f59e0b",
      helper: summary
        ? `${summary.openCount} hóa đơn chưa tất toán`
        : "Hóa đơn chưa tất toán",
    },
  ];

  const reset = () => {
    setPeriod(null);
    setSearch("");
    setStatus(undefined);
    setPage(1);
  };

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    void queryClient.invalidateQueries({ queryKey: ["sepay-events"] });
  };

  const columns: ColumnsType<Invoice> = [
    {
      title: "Mã hóa đơn",
      key: "invoice",
      width: 230,
      fixed: !isMobile ? "left" : false,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500 shadow-sm">
            <FileTextOutlined />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedInvoiceId(row.id)}
              className="whitespace-nowrap text-left font-mono font-semibold text-indigo-700 hover:underline"
            >
              {row.invoiceNumber}
            </button>
            <div className="text-xs text-slate-500">
              Kỳ {formatPeriod(row.billingMonth, row.billingYear)} · Hạn{" "}
              {formatDate(row.dueDate)}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Phòng",
      key: "room",
      render: (_, row) => (
        <Space>
          <HomeOutlined className="text-gray-400" />
          <Text strong>{row.contract.room.roomCode}</Text>
        </Space>
      ),
    },
    {
      title: "Khách thuê",
      key: "tenant",
      render: (_, row) => (
        <Space>
          <UserOutlined className="text-gray-400" />
          <Text>{row.contract.tenant.fullName}</Text>
        </Space>
      ),
    },
    {
      title: "Tiền phòng",
      dataIndex: "roomRent",
      key: "roomRent",
      align: "right",
      render: (value) => (
        <Text className="tabular-nums">{formatMoney(value)}</Text>
      ),
    },
    {
      title: "Điện",
      key: "electricity",
      align: "right",
      render: (_, row) => <UtilityAmount invoice={row} type="ELECTRICITY" />,
    },
    {
      title: "Nước",
      key: "water",
      align: "right",
      render: (_, row) => <UtilityAmount invoice={row} type="WATER" />,
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      key: "totalAmount",
      align: "right",
      render: (value) => (
        <Text strong className="tabular-nums">
          {formatMoney(value)}
        </Text>
      ),
    },
    {
      title: "Còn phải thu",
      key: "balance",
      align: "right",
      render: (_, row) => {
        const remaining = balanceOf(row);
        return (
          <Text
            strong
            className={`tabular-nums ${
              remaining > 0 ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            {formatMoney(remaining)}
          </Text>
        );
      },
    },
    {
      title: "Trạng thái",
      key: "status",
      render: (_, row) => (
        <Tag color={invoiceStatuses[row.status].color} className="!m-0">
          {invoiceStatuses[row.status].label}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 90,
      align: "center",
      fixed: !isMobile ? "right" : false,
      render: (_, row) => (
        <Tooltip title="Xem chi tiết hóa đơn">
          <Button
            type="text"
            icon={<EyeOutlined />}
            aria-label={`Xem hóa đơn ${row.invoiceNumber}`}
            onClick={() => setSelectedInvoiceId(row.id)}
          />
        </Tooltip>
      ),
    },
  ];

  const headerActions = (
    <Space wrap>
      <Segmented<"invoices" | "sepay">
        aria-label="Chế độ xem hóa đơn hoặc đối soát SePay"
        value={tab}
        onChange={setTab}
        options={[
          {
            value: "invoices",
            icon: <FileTextOutlined />,
            label: "Hóa đơn",
          },
          {
            value: "sepay",
            icon: <BankOutlined />,
            label: "Đối soát SePay",
          },
        ]}
      />
      <Button
        icon={<SyncOutlined />}
        loading={
          tab === "invoices"
            ? invoices.isFetching && !invoices.isLoading
            : sepayFetching > 0
        }
        onClick={refresh}
      >
        Đồng bộ
      </Button>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setCreateOpen(true)}
      >
        Lập hóa đơn
      </Button>
    </Space>
  );

  return (
    <div className="invoice-page">
      {/* 1. Summary Stat Cards */}
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.key} classNames={{ body: "!px-5 !py-4" }}>
            <Flex align="flex-start" justify="space-between" gap="small">
              <div className="min-w-0">
                <Text
                  type="secondary"
                  className="mb-1 block text-[13px] font-medium"
                >
                  {stat.label}
                </Text>
                {invoices.isLoading ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  <div
                    className="text-[22px] font-bold leading-tight tabular-nums"
                    style={{ color: stat.color }}
                  >
                    {stat.value ?? "—"}
                  </div>
                )}
                <Text type="secondary" className="mt-1 block text-xs">
                  {stat.helper}
                </Text>
              </div>
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                style={{
                  color: stat.color,
                  backgroundColor: `${stat.color}18`,
                }}
              >
                {stat.icon}
              </div>
            </Flex>
          </Card>
        ))}
      </div>

      {/* 2. Active View: Invoices or SePay Reconciliation */}
      {tab === "invoices" ? (
        <>
          <Card style={{ marginBottom: 16 }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={9} lg={9}>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Tìm mã hóa đơn, phòng hoặc khách thuê..."
                  allowClear
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
              </Col>
              <Col xs={24} sm={12} md={15} lg={15}>
                <Space wrap>
                  <DatePicker
                    picker="month"
                    format="MM/YYYY"
                    value={period}
                    placeholder="Tất cả kỳ"
                    style={{ width: 150 }}
                    onChange={(value) => {
                      setPeriod(value);
                      setPage(1);
                    }}
                  />
                  <Select
                    allowClear
                    value={status}
                    placeholder="Tất cả trạng thái"
                    style={{ width: 190 }}
                    options={Object.entries(invoiceStatuses).map(
                      ([value, entry]) => ({
                        value,
                        label: entry.label,
                      }),
                    )}
                    onChange={(value) => {
                      setStatus(value);
                      setPage(1);
                    }}
                  />
                  <Button icon={<ReloadOutlined />} onClick={reset}>
                    Làm mới
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>

          <Card
            title={
              <Flex
                align="center"
                justify="space-between"
                wrap
                gap={8}
                className="py-2"
              >
                <Flex align="center" gap={10} wrap>
                  <Title level={4} className="!m-0">
                    Danh sách hóa đơn điện nước
                  </Title>
                  <Tag color="blue" className="!m-0">
                    {period ? `Kỳ ${period.format("MM/YYYY")}` : "Tất cả kỳ"}
                  </Tag>
                </Flex>
                {headerActions}
              </Flex>
            }
          >
            {invoices.isError && (
              <Alert
                type="error"
                showIcon
                title={errorMessage(
                  invoices.error,
                  "Không thể tải danh sách hóa đơn",
                )}
                className="mb-4"
                action={
                  <Button size="small" onClick={() => invoices.refetch()}>
                    Thử lại
                  </Button>
                }
              />
            )}

            {isMobile ? (
              invoices.isLoading ? (
                <Skeleton active paragraph={{ rows: 4 }} />
              ) : data?.data.length ? (
                <Flex vertical gap={12}>
                  {data.data.map((row) => (
                    <Card key={row.id} size="small">
                      <Flex
                        align="flex-start"
                        justify="space-between"
                        gap={8}
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceId(row.id)}
                            className="break-all text-left font-mono font-semibold text-indigo-700"
                          >
                            {row.invoiceNumber}
                          </button>
                          <div className="mt-0.5 text-sm font-medium text-slate-700">
                            {row.contract.room.roomCode} ·{" "}
                            {row.contract.tenant.fullName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            Kỳ {formatPeriod(row.billingMonth, row.billingYear)}{" "}
                            · Hạn {formatDate(row.dueDate)}
                          </div>
                        </div>
                        <Tag
                          color={invoiceStatuses[row.status].color}
                          className="!m-0"
                        >
                          {invoiceStatuses[row.status].label}
                        </Tag>
                      </Flex>

                      <div className="my-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                        <div>
                          <div className="mb-1 text-xs text-slate-500">
                            <ThunderboltOutlined className="text-amber-500" />{" "}
                            Điện
                          </div>
                          <UtilityAmount invoice={row} type="ELECTRICITY" />
                        </div>
                        <div>
                          <div className="mb-1 text-xs text-slate-500">
                            <DropboxOutlined className="text-blue-500" /> Nước
                          </div>
                          <UtilityAmount invoice={row} type="WATER" />
                        </div>
                      </div>

                      <Flex align="flex-end" justify="space-between" gap={12}>
                        <div>
                          <Text type="secondary" className="block text-xs">
                            Tổng tiền
                          </Text>
                          <Text strong className="text-base tabular-nums">
                            {formatMoney(row.totalAmount)}
                          </Text>
                          <div className="text-xs text-amber-600 tabular-nums">
                            Còn phải thu: {formatMoney(balanceOf(row))}
                          </div>
                        </div>
                        <Button
                          size="small"
                          type="primary"
                          ghost
                          icon={<EyeOutlined />}
                          onClick={() => setSelectedInvoiceId(row.id)}
                        >
                          Chi tiết
                        </Button>
                      </Flex>
                    </Card>
                  ))}
                </Flex>
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Không có hóa đơn trong bộ lọc này"
                />
              )
            ) : (
              <Table<Invoice>
                rowKey="id"
                columns={columns}
                dataSource={data?.data ?? []}
                pagination={false}
                loading={invoices.isLoading}
                scroll={{ x: "max-content" }}
                locale={{ emptyText: "Không có hóa đơn trong bộ lọc này" }}
              />
            )}

            <Pagination
              currentPage={page}
              pageSize={limit}
              total={data?.total ?? 0}
              onChange={({ page: nextPage, limit: nextLimit }) => {
                setPage(nextLimit === limit ? nextPage : 1);
                setLimit(nextLimit);
              }}
            />
          </Card>
        </>
      ) : (
        <SepayEventsPanel
          onView={setSelectedInvoiceId}
          headerActions={headerActions}
        />
      )}

      {createOpen && (
        <InvoiceCreateModal
          period={period}
          onClose={() => setCreateOpen(false)}
          onCreated={(id, createdPeriod) => {
            setCreateOpen(false);
            setTab("invoices");
            setPeriod(createdPeriod);
            setPage(1);
            setSearch("");
            setStatus(undefined);
            setSelectedInvoiceId(id);
          }}
        />
      )}

      {selectedInvoiceId !== null && (
        <InvoiceDetailDrawer
          key={selectedInvoiceId}
          invoiceId={selectedInvoiceId}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}
    </div>
  );
};
