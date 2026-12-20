import { useState } from "react";
import { keepPreviousData, useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Card, DatePicker, Empty, Input, Select, Skeleton, Table, Tabs, Tag, Tooltip } from "antd";
import { BankOutlined, CheckCircleOutlined, ClockCircleOutlined, EyeOutlined, FileTextOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, ThunderboltOutlined, WalletOutlined } from "@ant-design/icons";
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
import { balanceOf, errorMessage, formatDate, formatMoney, formatPeriod, formatQuantity, invoiceStatuses } from "./invoice-format";
import "./invoice.css";

function UtilityAmount({ invoice, type }: { invoice: Invoice; type: "ELECTRICITY" | "WATER" }) {
  const lines = invoice.services.filter((service) => service.serviceType === type);
  if (!lines.length) return <span className="text-slate-400">—</span>;
  const amount = lines.reduce((sum, item) => sum + Number(item.amount), 0);
  const quantity = lines.reduce((sum, item) => sum + Number(item.quantity), 0);
  return <div><div className="font-medium text-slate-700 tabular-nums">{formatQuantity(quantity)} {type === "ELECTRICITY" ? "kWh" : "m³"}</div><div className="text-xs text-slate-500 tabular-nums">{formatMoney(amount)}</div></div>;
}

export const InvoicePage = () => {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("invoices");
  const [period, setPeriod] = useState<Dayjs | null>(dayjs());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InvoiceStatus>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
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
    { label: "Tổng hóa đơn", value: data?.total.toLocaleString("vi-VN"), icon: <FileTextOutlined />, color: "blue", helper: "Hóa đơn trong bộ lọc" },
    { label: "Tổng tiền lập hóa đơn", value: summary && formatMoney(summary.totalAmount), icon: <WalletOutlined />, color: "slate", helper: "Tổng số tiền phải thu" },
    { label: "Đã thu", value: summary && formatMoney(summary.paidAmount), icon: <CheckCircleOutlined />, color: "green", helper: "Tiền mặt và chuyển khoản" },
    { label: "Còn phải thu", value: summary && formatMoney(summary.outstandingAmount), icon: <ClockCircleOutlined />, color: "amber", helper: summary ? `${summary.openCount} hóa đơn chưa tất toán` : "Hóa đơn chưa tất toán" },
  ];

  const reset = () => { setPeriod(null); setSearch(""); setStatus(undefined); setPage(1); };
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    void queryClient.invalidateQueries({ queryKey: ["sepay-events"] });
  };

  const columns: ColumnsType<Invoice> = [
    { title: "Hóa đơn", key: "invoice", width: 190, render: (_, row) => <div><button type="button" onClick={() => setSelectedInvoiceId(row.id)} className="text-left font-semibold text-[#3154a5] hover:underline break-all">{row.invoiceNumber}</button><div className="text-xs text-slate-500 mt-1">Kỳ {formatPeriod(row.billingMonth, row.billingYear)} · Hạn {formatDate(row.dueDate)}</div></div> },
    { title: "Phòng / khách thuê", key: "room", width: 155, render: (_, row) => <div><div className="font-semibold">{row.contract.room.roomCode}</div><div className="text-xs text-slate-500 mt-1">{row.contract.tenant.fullName}</div></div> },
    { title: "Điện", key: "electricity", width: 105, align: "right", render: (_, row) => <UtilityAmount invoice={row} type="ELECTRICITY" /> },
    { title: "Nước", key: "water", width: 105, align: "right", render: (_, row) => <UtilityAmount invoice={row} type="WATER" /> },
    { title: "Tổng tiền", dataIndex: "totalAmount", width: 130, align: "right", render: (value) => <strong className="text-[#0f2240] tabular-nums">{formatMoney(value)}</strong> },
    { title: "Còn phải thu", key: "balance", width: 130, align: "right", render: (_, row) => <span className={`font-semibold tabular-nums ${balanceOf(row) > 0 ? "text-amber-700" : "text-emerald-700"}`}>{formatMoney(balanceOf(row))}</span> },
    { title: "Trạng thái", key: "status", width: 140, render: (_, row) => <Tag color={invoiceStatuses[row.status].color} className="!m-0">{invoiceStatuses[row.status].label}</Tag> },
    { title: "", key: "actions", width: 55, align: "center", render: (_, row) => <Tooltip title="Xem hóa đơn"><Button type="text" icon={<EyeOutlined />} aria-label={`Xem hóa đơn ${row.invoiceNumber}`} onClick={() => setSelectedInvoiceId(row.id)} /></Tooltip> },
  ];

  return (
    <div className="invoice-page mx-auto max-w-[1500px] p-2 sm:p-5 lg:p-7 min-h-full">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-5">
        <div>
          <h1 className="text-2xl lg:text-3xl !m-0 !mb-1 font-extrabold tracking-tight text-[#0f2240]">Hóa đơn điện nước</h1>
          <p className="!m-0 text-sm text-slate-500">Lập hóa đơn theo phòng, theo dõi công nợ và đối soát thanh toán.</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Button size="large" icon={<ReloadOutlined />} loading={tab === "invoices" ? invoices.isFetching : sepayFetching > 0} onClick={refresh}>Làm mới</Button>
          <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>Lập hóa đơn</Button>
        </div>
      </header>

      <Tabs activeKey={tab} onChange={setTab} items={[
        { key: "invoices", label: <span className="flex items-center gap-2"><FileTextOutlined /> Hóa đơn</span> },
        { key: "sepay", label: <span className="flex items-center gap-2"><BankOutlined /> Đối soát SePay</span> },
      ]} className="invoice-tabs" />

      {tab === "invoices" ? <>
        <div className="mb-4 grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3">
          {stats.map((stat) => <section key={stat.label} className={`invoice-stat invoice-stat-${stat.color}`}>
            <div className="flex justify-between items-start gap-2"><span className="text-sm font-semibold text-slate-600">{stat.label}</span><span className="invoice-stat-icon">{stat.icon}</span></div>
            {invoices.isLoading ? <Skeleton.Input active size="small" /> : <div className="invoice-stat-value tabular-nums">{stat.value ?? "—"}</div>}
            <div className="text-xs text-slate-500 mt-1">{stat.helper}</div>
          </section>)}
        </div>

        <Card className="!rounded-2xl !border-slate-200 !shadow-sm" styles={{ body: { padding: 0 } }}>
          <div className="border-b border-slate-100 px-4 sm:px-5 py-4">
            <div className="flex flex-wrap justify-between gap-2 mb-3"><h2 className="!m-0 text-base font-bold text-[#0f2240]">Danh sách hóa đơn</h2><span className="text-sm text-slate-500">{period ? `Kỳ ${period.format("MM/YYYY")}` : "Tất cả kỳ"}</span></div>
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <Input className="flex-1 min-w-0" prefix={<SearchOutlined className="text-slate-400" />} placeholder="Tìm mã hóa đơn, phòng hoặc khách thuê" allowClear value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
              <div className="flex flex-col min-[480px]:flex-row flex-wrap gap-2">
                <DatePicker picker="month" format="MM/YYYY" value={period} placeholder="Tất cả kỳ" className="!w-full min-[480px]:!w-[145px]" onChange={(value) => { setPeriod(value); setPage(1); }} />
                <Select allowClear value={status} placeholder="Tất cả trạng thái" className="!w-full min-[480px]:!w-[190px]" options={Object.entries(invoiceStatuses).map(([value, entry]) => ({ value, label: entry.label }))} onChange={(value) => { setStatus(value); setPage(1); }} />
                <Button onClick={reset} className="!text-slate-600">Xóa bộ lọc</Button>
              </div>
            </div>
          </div>
          <div className="px-3 sm:px-5 py-4">
            {invoices.isError && <Alert type="error" showIcon title={errorMessage(invoices.error, "Không thể tải danh sách hóa đơn")} className="mb-4" action={<Button size="small" onClick={() => invoices.refetch()}>Thử lại</Button>} />}
            {isMobile ? (
              invoices.isLoading ? <Skeleton active paragraph={{ rows: 4 }} /> : data?.data.length ? <div className="space-y-3">
                {data.data.map((row) => <div className="rounded-xl border border-slate-200 p-4" key={row.id}>
                  <div className="flex items-start justify-between gap-2"><div className="min-w-0"><button type="button" onClick={() => setSelectedInvoiceId(row.id)} className="font-semibold text-[#3154a5] text-left break-all">{row.invoiceNumber}</button><div className="text-sm text-slate-600">{row.contract.room.roomCode} · {row.contract.tenant.fullName}</div><div className="text-xs text-slate-500 mt-1">Kỳ {formatPeriod(row.billingMonth, row.billingYear)} · Hạn {formatDate(row.dueDate)}</div></div><Tag color={invoiceStatuses[row.status].color} className="!mr-0">{invoiceStatuses[row.status].label}</Tag></div>
                  <div className="my-3 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3"><div><div className="text-xs text-slate-500 mb-1"><ThunderboltOutlined /> Điện</div><UtilityAmount invoice={row} type="ELECTRICITY" /></div><div><div className="text-xs text-slate-500 mb-1">Nước</div><UtilityAmount invoice={row} type="WATER" /></div></div>
                  <div className="flex justify-between gap-3 items-end"><div><div className="text-xs text-slate-500">Tổng tiền</div><strong className="text-base text-[#0f2240]">{formatMoney(row.totalAmount)}</strong><div className="text-xs text-amber-700">Còn phải thu {formatMoney(balanceOf(row))}</div></div><Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedInvoiceId(row.id)}>Chi tiết</Button></div>
                </div>)}
              </div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có hóa đơn trong bộ lọc này" />
            ) : <Table<Invoice> rowKey="id" columns={columns} dataSource={data?.data ?? []} pagination={false} loading={invoices.isLoading} scroll={{ x: 1010 }} className="invoice-table" locale={{ emptyText: "Không có hóa đơn trong bộ lọc này" }} />}
          </div>
          <Pagination currentPage={page} pageSize={limit} total={data?.total ?? 0} onChange={({ page: nextPage, limit: nextLimit }) => { setPage(nextLimit === limit ? nextPage : 1); setLimit(nextLimit); }} />
        </Card>
      </> : <SepayEventsPanel onView={setSelectedInvoiceId} />}

      {createOpen && <InvoiceCreateModal period={period} onClose={() => setCreateOpen(false)} onCreated={(id, createdPeriod) => {
        setCreateOpen(false); setTab("invoices"); setPeriod(createdPeriod); setPage(1); setSearch(""); setStatus(undefined); setSelectedInvoiceId(id);
      }} />}
      {selectedInvoiceId !== null && <InvoiceDetailDrawer key={selectedInvoiceId} invoiceId={selectedInvoiceId} onClose={() => setSelectedInvoiceId(null)} />}
    </div>
  );
};
