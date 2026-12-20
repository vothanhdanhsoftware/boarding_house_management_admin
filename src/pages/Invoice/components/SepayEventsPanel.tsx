import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Card, Input, Select, Table, Tag, Tooltip } from "antd";
import { EyeOutlined, SearchOutlined } from "@ant-design/icons";
import { invoiceApi } from "../../../api/invoice.api";
import { Pagination } from "../../../components/Pagination/Pagination";
import { useDebounce } from "../../../hooks/useDebounce";
import type { SepayEvent, SepayEventStatus } from "../../../types/invoice";
import { errorMessage, formatDateTime, formatMoney, sepayReasons, sepayStatuses } from "../invoice-format";

export function SepayEventsPanel({ onView }: { onView: (invoiceId: number) => void }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SepayEventStatus>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const debouncedSearch = useDebounce(search.trim(), 400);
  const query = { page, limit, search: debouncedSearch || undefined, status };
  const events = useQuery({
    queryKey: ["sepay-events", query], queryFn: () => invoiceApi.sepayEvents(query),
    refetchInterval: 10000, refetchOnWindowFocus: true, retry: false,
  });

  return (
    <Card className="!rounded-2xl !border-slate-200 !shadow-sm" styles={{ body: { padding: 0 } }}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row flex-1 gap-3">
          <Input allowClear value={search} placeholder="Mã thanh toán, hóa đơn hoặc giao dịch" prefix={<SearchOutlined className="text-slate-400" />} className="sm:!w-[290px]" onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
          <Select allowClear value={status} placeholder="Tất cả trạng thái" className="!w-full sm:!w-[185px]" options={Object.entries(sepayStatuses).map(([value, entry]) => ({ value, label: entry.label }))} onChange={(value) => { setStatus(value); setPage(1); }} />
        </div>
      </div>
      <div className="px-4 sm:px-5 py-4">
        {events.isError && <Alert className="mb-3" type="error" showIcon title={errorMessage(events.error, "Không thể tải giao dịch SePay")} />}
        <Table<SepayEvent>
          rowKey="providerTransactionId" dataSource={events.data?.data ?? []} loading={events.isLoading}
          pagination={false} size="middle" scroll={{ x: 850 }} locale={{ emptyText: "Chưa có giao dịch SePay" }}
          columns={[
            { title: "Thời gian / giao dịch", key: "transaction", width: 180, render: (_, event) => <><div className="font-semibold">{formatDateTime(event.transactionDate)}</div><div className="text-xs text-slate-500">#{event.providerTransactionId} · {event.gateway}</div></> },
            { title: "Hóa đơn / mã thanh toán", key: "invoice", width: 220, render: (_, event) => <><div className="font-medium">{event.paymentSession?.invoice.invoiceNumber || "Chưa xác định"}</div><div className="text-xs text-slate-500 break-all">{event.paymentCode || "—"}</div></> },
            { title: "Số tiền", key: "amount", align: "right", width: 125, render: (_, event) => <span className={`font-semibold tabular-nums ${event.transferType === "out" ? "text-slate-600" : "text-emerald-700"}`}>{event.transferType === "out" ? "−" : "+"}{formatMoney(event.amount)}</span> },
            { title: "Trạng thái / kết quả", key: "status", width: 220, render: (_, event) => <><Tag color={sepayStatuses[event.status].color}>{sepayStatuses[event.status].label}</Tag>{event.reason && <div className="mt-1 text-xs text-slate-500">{sepayReasons[event.reason] ?? event.reason}</div>}</> },
            { title: "", key: "action", width: 62, align: "center", render: (_, event) => event.paymentSession ? <Tooltip title="Xem hóa đơn"><Button type="text" icon={<EyeOutlined />} aria-label="Xem hóa đơn" onClick={() => onView(event.paymentSession!.invoice.id)} /></Tooltip> : null },
          ]}
        />
      </div>
      <Pagination currentPage={page} pageSize={limit} total={events.data?.total ?? 0} onChange={({ page, limit }) => { setPage(limit === query.limit ? page : 1); setLimit(limit); }} />
    </Card>
  );
}
