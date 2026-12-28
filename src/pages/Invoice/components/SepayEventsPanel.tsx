import type { ReactNode } from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Col,
  Flex,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import {
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { invoiceApi } from "../../../api/invoice.api";
import { Pagination } from "../../../components/Pagination/Pagination";
import { useDebounce } from "../../../hooks/useDebounce";
import type { SepayEvent, SepayEventStatus } from "../../../types/invoice";
import {
  errorMessage,
  formatDateTime,
  formatMoney,
  sepayReasons,
  sepayStatuses,
} from "../invoice-format";

const { Title, Text } = Typography;

interface SepayEventsPanelProps {
  onView: (invoiceId: number) => void;
  headerActions?: ReactNode;
}

export function SepayEventsPanel({
  onView,
  headerActions,
}: SepayEventsPanelProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SepayEventStatus>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const debouncedSearch = useDebounce(search.trim(), 400);
  const query = { page, limit, search: debouncedSearch || undefined, status };

  const events = useQuery({
    queryKey: ["sepay-events", query],
    queryFn: () => invoiceApi.sepayEvents(query),
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const handleReset = () => {
    setSearch("");
    setStatus(undefined);
    setPage(1);
  };

  return (
    <>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={10} lg={10}>
            <Input
              allowClear
              value={search}
              placeholder="Tìm theo mã thanh toán, mã hóa đơn hoặc mã giao dịch..."
              prefix={<SearchOutlined />}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </Col>
          <Col xs={24} sm={12} md={14} lg={14}>
            <Space wrap>
              <Select
                allowClear
                value={status}
                placeholder="Tất cả trạng thái"
                style={{ width: 190 }}
                options={Object.entries(sepayStatuses).map(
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
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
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
            <Title level={4} className="!m-0">
              Đối soát giao dịch SePay
            </Title>
            {headerActions}
          </Flex>
        }
      >
        {events.isError && (
          <Alert
            className="mb-4"
            type="error"
            showIcon
            title={errorMessage(
              events.error,
              "Không thể tải giao dịch SePay",
            )}
          />
        )}

        <Table<SepayEvent>
          rowKey="providerTransactionId"
          dataSource={events.data?.data ?? []}
          loading={events.isLoading}
          pagination={false}
          scroll={{ x: "max-content" }}
          locale={{ emptyText: "Chưa có giao dịch SePay" }}
          columns={[
            {
              title: "Thời gian / giao dịch",
              key: "transaction",
              render: (_, event) => (
                <div>
                  <Text strong>{formatDateTime(event.transactionDate)}</Text>
                  <div className="text-xs text-slate-500">
                    #{event.providerTransactionId} · {event.gateway}
                  </div>
                </div>
              ),
            },
            {
              title: "Hóa đơn / mã thanh toán",
              key: "invoice",
              render: (_, event) => (
                <div>
                  <Text strong className="font-mono text-indigo-700">
                    {event.paymentSession?.invoice.invoiceNumber ||
                      "Chưa xác định"}
                  </Text>
                  <div className="break-all text-xs text-slate-500">
                    {event.paymentCode || "—"}
                  </div>
                </div>
              ),
            },
            {
              title: "Số tiền",
              key: "amount",
              align: "right",
              render: (_, event) => (
                <Text
                  strong
                  className={`tabular-nums ${
                    event.transferType === "out"
                      ? "text-slate-600"
                      : "text-emerald-600"
                  }`}
                >
                  {event.transferType === "out" ? "−" : "+"}
                  {formatMoney(event.amount)}
                </Text>
              ),
            },
            {
              title: "Trạng thái / kết quả",
              key: "status",
              render: (_, event) => (
                <div>
                  <Tag
                    color={sepayStatuses[event.status].color}
                    className="!m-0"
                  >
                    {sepayStatuses[event.status].label}
                  </Tag>
                  {event.reason && (
                    <div className="mt-1 text-xs text-slate-500">
                      {sepayReasons[event.reason] ?? event.reason}
                    </div>
                  )}
                </div>
              ),
            },
            {
              title: "Thao tác",
              key: "action",
              width: 90,
              align: "center",
              fixed: "right",
              render: (_, event) =>
                event.paymentSession ? (
                  <Tooltip title="Xem hóa đơn">
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      aria-label="Xem hóa đơn"
                      onClick={() => onView(event.paymentSession!.invoice.id)}
                    />
                  </Tooltip>
                ) : (
                  <Text type="secondary">—</Text>
                ),
            },
          ]}
        />

        <Pagination
          currentPage={page}
          pageSize={limit}
          total={events.data?.total ?? 0}
          onChange={({ page: nextPage, limit: nextLimit }) => {
            setPage(nextLimit === query.limit ? nextPage : 1);
            setLimit(nextLimit);
          }}
        />
      </Card>
    </>
  );
}
