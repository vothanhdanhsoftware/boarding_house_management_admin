import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  App,
  Avatar,
  Button,
  Card,
  Divider,
  Drawer,
  Empty,
  Flex,
  Modal,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  theme,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  BankOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  FileTextOutlined,
  SyncOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { invoiceApi } from "../../../api/invoice.api";
import type { InvoicePayment } from "../../../types/invoice";
import {
  balanceOf,
  errorMessage,
  formatDate,
  formatDateTime,
  formatMoney,
  formatPeriod,
  formatQuantity,
  invoiceStatuses,
  unitLabel,
} from "../invoice-format";

const { Text } = Typography;

type CashConfirmation = { amount: number; idempotencyKey: string };

interface BreakdownRow {
  key: string;
  name: string;
  reading: string;
  quantityText: string;
  unitPrice: number;
  amount: number;
}

export function InvoiceDetailDrawer({
  invoiceId,
  onClose,
}: {
  invoiceId: number;
  onClose: () => void;
}) {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [cash, setCash] = useState<CashConfirmation | null>(null);

  const invoice = useQuery({
    queryKey: ["invoices", "detail", invoiceId],
    queryFn: () => invoiceApi.detail(invoiceId),
    refetchInterval: (query) =>
      query.state.data && balanceOf(query.state.data) > 0 ? 5000 : false,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const history = useQuery({
    queryKey: ["invoices", "payments", invoiceId],
    queryFn: () => invoiceApi.payments(invoiceId),
    refetchInterval:
      invoice.data && balanceOf(invoice.data) > 0 ? 5000 : false,
    refetchOnWindowFocus: true,
  });

  const payment = useMutation({
    mutationFn: ({ amount, idempotencyKey }: CashConfirmation) =>
      invoiceApi.recordCashPayment(invoiceId, amount, idempotencyKey),
    onSuccess: () => {
      message.success("Đã ghi nhận thu tiền mặt");
      setCash(null);
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: () => {
      void invoice.refetch();
      void history.refetch();
    },
  });

  const data = invoice.data;
  const status = data && invoiceStatuses[data.status];
  const balance = data ? balanceOf(data) : 0;

  const closeCash = () => {
    setCash(null);
    payment.reset();
  };

  const breakdownRows: BreakdownRow[] = data
    ? [
        {
          key: "room-rent",
          name: "Tiền thuê phòng",
          reading: "—",
          quantityText: "1 tháng",
          unitPrice: Number(data.roomRent),
          amount: Number(data.roomRent),
        },
        ...data.services.map((service) => ({
          key: `service-${service.id}`,
          name: service.serviceName,
          reading:
            service.prevReading !== null && service.currReading !== null
              ? `${formatQuantity(service.prevReading)} → ${formatQuantity(service.currReading)}`
              : "—",
          quantityText: `${formatQuantity(service.quantity)} ${unitLabel(service.unit)}`,
          unitPrice: Number(service.unitPrice),
          amount: Number(service.amount),
        })),
      ]
    : [];

  const breakdownColumns: ColumnsType<BreakdownRow> = [
    {
      title: "Khoản thu",
      dataIndex: "name",
      key: "name",
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: "Chỉ số cũ → mới",
      dataIndex: "reading",
      key: "reading",
      render: (reading: string) => (
        <Text type={reading === "—" ? "secondary" : undefined} className="tabular-nums">
          {reading}
        </Text>
      ),
    },
    {
      title: "Số lượng",
      dataIndex: "quantityText",
      key: "quantityText",
      align: "right",
      render: (qty: string) => <span className="tabular-nums">{qty}</span>,
    },
    {
      title: "Đơn giá",
      dataIndex: "unitPrice",
      key: "unitPrice",
      align: "right",
      render: (val: number) => (
        <span className="tabular-nums">{formatMoney(val)}</span>
      ),
    },
    {
      title: "Thành tiền",
      dataIndex: "amount",
      key: "amount",
      align: "right",
      render: (val: number) => (
        <Text strong className="tabular-nums">
          {formatMoney(val)}
        </Text>
      ),
    },
  ];

  const summaryCards = data
    ? [
        {
          key: "total",
          label: "Tổng hóa đơn",
          value: formatMoney(data.totalAmount),
          sub: `Hạn TT: ${formatDate(data.dueDate)}`,
          color: "#1677ff",
          icon: <WalletOutlined />,
        },
        {
          key: "paid",
          label: "Đã thanh toán",
          value: formatMoney(data.paidAmount),
          sub: data.paidDate
            ? `Tất toán: ${formatDate(data.paidDate)}`
            : "Tiền mặt & chuyển khoản",
          color: "#10b981",
          icon: <CheckCircleOutlined />,
        },
        {
          key: "balance",
          label: "Còn phải thu",
          value: formatMoney(balance),
          sub: balance > 0 ? "Chưa tất toán" : "Đã thu đủ",
          color: balance > 0 ? "#f59e0b" : "#10b981",
          icon: <ClockCircleOutlined />,
        },
      ]
    : [];

  return (
    <>
      <Drawer
        open
        width="min(820px, 100vw)"
        onClose={onClose}
        title={
          <Flex align="center" gap={10} wrap>
            <Avatar
              shape="square"
              size={32}
              icon={<FileTextOutlined />}
              style={{
                backgroundColor: token.colorPrimaryBg,
                color: token.colorPrimary,
              }}
            />
            <span className="font-semibold">
              {data ? `Hóa đơn ${data.invoiceNumber}` : "Chi tiết hóa đơn"}
            </span>
            {status && (
              <Tag color={status.color} className="!m-0">
                {status.label}
              </Tag>
            )}
          </Flex>
        }
        extra={
          <Button
            size="small"
            icon={<SyncOutlined />}
            loading={invoice.isFetching && !invoice.isLoading}
            aria-label="Làm mới hóa đơn"
            onClick={() => {
              void invoice.refetch();
              void history.refetch();
            }}
          >
            Đồng bộ
          </Button>
        }
        footer={
          data && balance > 0 ? (
            <Flex
              align="center"
              justify="space-between"
              wrap
              gap={12}
              className="py-1"
            >
              <div>
                <Text type="secondary" className="block text-xs">
                  Số tiền còn phải thu
                </Text>
                <Text strong className="text-lg text-amber-600 tabular-nums">
                  {formatMoney(balance)}
                </Text>
              </div>
              <Button
                type="primary"
                icon={<DollarOutlined />}
                onClick={() => {
                  payment.reset();
                  setCash({
                    amount: balance,
                    idempotencyKey: crypto.randomUUID(),
                  });
                }}
              >
                Ghi nhận thu tiền mặt
              </Button>
            </Flex>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          {invoice.isLoading && <Skeleton active paragraph={{ rows: 8 }} />}

          {invoice.isError && (
            <Alert
              type="error"
              showIcon
              title={errorMessage(invoice.error, "Không thể tải hóa đơn")}
              action={
                <Button size="small" onClick={() => invoice.refetch()}>
                  Thử lại
                </Button>
              }
            />
          )}

          {data && (
            <>
              {/* 1. Financial Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {summaryCards.map((card) => (
                  <Card key={card.key} size="small" classNames={{ body: "!p-3.5" }}>
                    <Flex align="flex-start" justify="space-between" gap={8}>
                      <div className="min-w-0">
                        <Text type="secondary" className="block text-xs font-medium">
                          {card.label}
                        </Text>
                        <div
                          className="mt-1 text-lg font-bold leading-tight tabular-nums"
                          style={{ color: card.color }}
                        >
                          {card.value}
                        </div>
                        <Text type="secondary" className="mt-1 block text-[11px]">
                          {card.sub}
                        </Text>
                      </div>
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base"
                        style={{
                          color: card.color,
                          backgroundColor: `${card.color}18`,
                        }}
                      >
                        {card.icon}
                      </div>
                    </Flex>
                  </Card>
                ))}
              </div>

              {/* 2. Invoice General Information (Flat Key-Value Grid) */}
              <Card size="small" title="Thông tin hóa đơn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 px-1 py-0.5">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Mã hóa đơn
                    </div>
                    <div className="mt-1">
                      <Text
                        strong
                        copyable
                        className="font-mono text-indigo-700"
                      >
                        {data.invoiceNumber}
                      </Text>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Mã hợp đồng
                    </div>
                    <div className="mt-1">
                      <Text copyable className="font-mono">
                        {data.contract.contractNumber}
                      </Text>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Phòng thuê
                    </div>
                    <div className="mt-1 truncate">
                      <Text strong>{data.room.roomCode}</Text>
                      {data.room.name ? (
                        <Text type="secondary"> · {data.room.name}</Text>
                      ) : null}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Khách thuê
                    </div>
                    <div className="mt-1 truncate">
                      <Text strong>{data.contract.tenant.fullName}</Text>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Kỳ thanh toán
                    </div>
                    <div className="mt-1">
                      <Tag color="blue" className="!m-0">
                        Kỳ {formatPeriod(data.billingMonth, data.billingYear)}
                      </Tag>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Chu kỳ tính
                    </div>
                    <div className="mt-1 text-sm text-slate-800 tabular-nums">
                      {formatDate(data.periodStart)} –{" "}
                      {formatDate(data.periodEnd)}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Hạn thanh toán
                    </div>
                    <div className="mt-1">
                      <Text strong className="tabular-nums">
                        {formatDate(data.dueDate)}
                      </Text>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Người lập
                    </div>
                    <div className="mt-1 text-sm text-slate-800">
                      {data.creator?.username || "Hệ thống"}
                    </div>
                  </div>
                </div>
              </Card>

              {/* 3. Line Items Breakdown */}
              <Card
                size="small"
                title="Chi tiết các khoản thu"
                extra={
                  <Text type="secondary" className="text-xs">
                    {data.services.length + 1} khoản mục
                  </Text>
                }
              >
                <Table<BreakdownRow>
                  rowKey="key"
                  size="small"
                  bordered
                  pagination={false}
                  dataSource={breakdownRows}
                  columns={breakdownColumns}
                  scroll={{ x: 540 }}
                />

                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-sm">
                  <Flex justify="space-between" className="mb-1.5">
                    <Text type="secondary">Tiền thuê phòng</Text>
                    <Text className="tabular-nums">
                      {formatMoney(data.roomRent)}
                    </Text>
                  </Flex>
                  <Flex justify="space-between" className="mb-1.5">
                    <Text type="secondary">Tổng tiền dịch vụ</Text>
                    <Text className="tabular-nums">
                      {formatMoney(data.subtotal)}
                    </Text>
                  </Flex>
                  {Number(data.discount) > 0 && (
                    <Flex justify="space-between" className="mb-1.5">
                      <Text type="secondary">Giảm giá</Text>
                      <Text className="text-emerald-600 tabular-nums">
                        −{formatMoney(data.discount)}
                      </Text>
                    </Flex>
                  )}
                  <Divider className="!my-2" />
                  <Flex align="center" justify="space-between">
                    <Text strong className="text-base">
                      Tổng thanh toán
                    </Text>
                    <Text
                      strong
                      className="text-lg tabular-nums"
                      style={{ color: token.colorPrimary }}
                    >
                      {formatMoney(data.totalAmount)}
                    </Text>
                  </Flex>
                </div>
              </Card>

              {/* 4. Note */}
              {data.note && (
                <Card size="small" title="Ghi chú">
                  <Text className="whitespace-pre-wrap text-sm">
                    {data.note}
                  </Text>
                </Card>
              )}

              {/* 5. Payment History */}
              <Card
                size="small"
                title="Lịch sử thanh toán"
                extra={
                  history.data ? (
                    <Tag color="blue" className="!m-0">
                      {history.data.length} giao dịch
                    </Tag>
                  ) : null
                }
              >
                {history.isError && (
                  <Alert
                    type="error"
                    showIcon
                    title={errorMessage(
                      history.error,
                      "Không thể tải lịch sử giao dịch",
                    )}
                    action={
                      <Button size="small" onClick={() => history.refetch()}>
                        Thử lại
                      </Button>
                    }
                  />
                )}
                {history.isLoading && (
                  <Skeleton active paragraph={{ rows: 2 }} />
                )}
                {history.isSuccess &&
                  (history.data.length ? (
                    <Flex vertical gap={8}>
                      {history.data.map((item) => (
                        <PaymentRow key={item.id} item={item} />
                      ))}
                    </Flex>
                  ) : (
                    <Empty
                      description="Chưa có giao dịch thanh toán"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  ))}
              </Card>
            </>
          )}
        </div>
      </Drawer>

      {cash && (
        <Modal
          title="Xác nhận đã thu tiền mặt"
          open
          onCancel={closeCash}
          onOk={() => payment.mutate(cash)}
          okText="Xác nhận đã thu"
          cancelText="Hủy"
          confirmLoading={payment.isPending}
          closable={!payment.isPending}
          maskClosable={!payment.isPending}
          keyboard={!payment.isPending}
          cancelButtonProps={{ disabled: payment.isPending }}
        >
          <p className="mb-3 text-slate-600">
            Chỉ xác nhận khi bạn đã nhận đủ tiền mặt cho hóa đơn{" "}
            <Text strong className="font-mono">
              {data?.invoiceNumber}
            </Text>
            .
          </p>
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
            <Text type="secondary" className="block text-xs">
              Số tiền đã nhận
            </Text>
            <div className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
              {formatMoney(cash.amount)}
            </div>
          </div>
          {payment.isError && (
            <Alert
              type="error"
              showIcon
              title={errorMessage(
                payment.error,
                "Chưa thể xác nhận thu tiền",
              )}
            />
          )}
        </Modal>
      )}
    </>
  );
}

function PaymentRow({ item }: { item: InvoicePayment }) {
  const isSepay = item.paymentMetadata?.provider === "SEPAY";
  const method = isSepay
    ? "Chuyển khoản · SePay"
    : item.paymentMethod === "CASH"
      ? "Tiền mặt"
      : item.paymentMethod === "BANK_TRANSFER"
        ? "Chuyển khoản"
        : item.paymentMethod ?? "Thanh toán";

  const code =
    item.paymentMetadata?.paymentCode ||
    item.referenceNumber ||
    item.transactionCode ||
    "";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
      <Space align="start" size={12} className="min-w-0">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base ${
            isSepay
              ? "bg-blue-50 text-blue-600"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {isSepay ? <BankOutlined /> : <DollarOutlined />}
        </div>
        <div className="min-w-0">
          <Flex align="center" gap={6} wrap>
            <Text strong>{method}</Text>
            {item.status === "COMPLETED" && (
              <Tag color="success" className="!m-0">
                Thành công
              </Tag>
            )}
          </Flex>
          <div className="mt-0.5 text-xs text-slate-500">
            {formatDateTime(item.transactionDate)}
            {item.creator?.username ? ` · ${item.creator.username}` : ""}
          </div>
          {code && (
            <Text copyable className="break-all font-mono text-xs text-slate-500">
              {code}
            </Text>
          )}
          {item.description && (
            <div className="text-xs text-slate-500">{item.description}</div>
          )}
        </div>
      </Space>
      <Text
        strong
        className="whitespace-nowrap text-base text-emerald-600 sm:text-right tabular-nums"
      >
        +{formatMoney(item.amount)}
      </Text>
    </div>
  );
}
