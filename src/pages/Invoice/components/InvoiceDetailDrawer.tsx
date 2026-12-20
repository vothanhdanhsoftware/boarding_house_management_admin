import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Drawer, Empty, Modal, Skeleton, Table, Tag } from "antd";
import { BankOutlined, DollarOutlined, ReloadOutlined } from "@ant-design/icons";
import { invoiceApi } from "../../../api/invoice.api";
import type { InvoicePayment, InvoiceServiceLine } from "../../../types/invoice";
import { balanceOf, errorMessage, formatDate, formatDateTime, formatMoney, formatPeriod, formatQuantity, invoiceStatuses, unitLabel } from "../invoice-format";

type CashConfirmation = { amount: number; idempotencyKey: string };

export function InvoiceDetailDrawer({ invoiceId, onClose }: { invoiceId: number; onClose: () => void }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [cash, setCash] = useState<CashConfirmation | null>(null);
  const invoice = useQuery({
    queryKey: ["invoices", "detail", invoiceId],
    queryFn: () => invoiceApi.detail(invoiceId),
    refetchInterval: (query) => query.state.data && balanceOf(query.state.data) > 0 ? 5000 : false,
    refetchOnWindowFocus: true,
    retry: false,
  });
  const history = useQuery({
    queryKey: ["invoices", "payments", invoiceId],
    queryFn: () => invoiceApi.payments(invoiceId),
    refetchInterval: invoice.data && balanceOf(invoice.data) > 0 ? 5000 : false,
    refetchOnWindowFocus: true,
  });
  const payment = useMutation({
    mutationFn: ({ amount, idempotencyKey }: CashConfirmation) => invoiceApi.recordCashPayment(invoiceId, amount, idempotencyKey),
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

  return (
    <>
      <Drawer
        open title={<div className="flex flex-wrap items-center gap-2"><span className="font-bold text-[#0f2240]">Chi tiết hóa đơn</span>{status && <Tag color={status.color} className="!m-0">{status.label}</Tag>}</div>}
        width="min(790px, 100vw)" onClose={onClose}
        extra={<Button type="text" icon={<ReloadOutlined />} loading={invoice.isFetching && !invoice.isLoading} aria-label="Làm mới hóa đơn" onClick={() => { void invoice.refetch(); void history.refetch(); }} />}
        footer={data && balance > 0 ? <div className="flex flex-wrap items-center justify-between gap-3">
          <div><span className="text-xs text-slate-500">Còn phải thu</span><div className="font-bold text-lg text-amber-700">{formatMoney(balance)}</div></div>
          <Button type="primary" icon={<DollarOutlined />} onClick={() => { payment.reset(); setCash({ amount: balance, idempotencyKey: crypto.randomUUID() }); }}>Ghi nhận thu tiền mặt</Button>
        </div> : undefined}
      >
        <div className="p-4 sm:p-6 space-y-5">
          {invoice.isLoading && <Skeleton active paragraph={{ rows: 8 }} />}
          {invoice.isError && <Alert type="error" showIcon title={errorMessage(invoice.error, "Không thể tải hóa đơn")} action={<Button size="small" onClick={() => invoice.refetch()}>Thử lại</Button>} />}
          {data && <>
            <section className="rounded-2xl bg-[#0f2240] text-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="mb-1 text-xs text-blue-200">Hóa đơn {formatPeriod(data.billingMonth, data.billingYear)}</p><h2 className="!m-0 text-xl font-bold tracking-tight">{data.invoiceNumber}</h2><div className="mt-2 text-sm text-slate-200">{data.room.roomCode} · {data.room.name}</div><div className="text-sm text-slate-200">{data.contract.tenant.fullName}</div></div>
                <div className="text-left sm:text-right"><p className="mb-1 text-xs text-blue-200">Tổng hóa đơn</p><div className="text-2xl sm:text-3xl font-bold tabular-nums">{formatMoney(data.totalAmount)}</div><div className="text-xs text-slate-200 mt-1">Hạn thanh toán {formatDate(data.dueDate)}</div></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/15 pt-3"><div><div className="text-xs text-slate-300">Đã thu</div><strong className="text-emerald-300 text-lg tabular-nums">{formatMoney(data.paidAmount)}</strong></div><div><div className="text-xs text-slate-300">Còn phải thu</div><strong className="text-amber-200 text-lg tabular-nums">{formatMoney(balance)}</strong></div></div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap justify-between gap-2 mb-3"><h3 className="!m-0 text-base font-bold text-[#0f2240]">Các khoản thu</h3><span className="text-xs text-slate-500">{formatDate(data.periodStart)} – {formatDate(data.periodEnd)}</span></div>
              <div className="flex items-center justify-between bg-slate-50 rounded-lg p-3 mb-2"><div className="font-semibold text-slate-700">Tiền thuê phòng</div><strong className="tabular-nums">{formatMoney(data.roomRent)}</strong></div>
              <Table<InvoiceServiceLine>
                rowKey="id" size="small" pagination={false} dataSource={data.services} scroll={{ x: 510 }}
                locale={{ emptyText: "Không có dịch vụ phát sinh" }}
                columns={[
                  { title: "Dịch vụ", dataIndex: "serviceName", render: (name: string, service) => <><strong>{name}</strong>{service.prevReading !== null && service.currReading !== null && <div className="text-xs text-slate-500">{formatQuantity(service.prevReading)} → {formatQuantity(service.currReading)}</div>}</> },
                  { title: "SL", dataIndex: "quantity", align: "right", render: (value, service) => `${formatQuantity(value)} ${unitLabel(service.unit)}` },
                  { title: "Đơn giá", dataIndex: "unitPrice", align: "right", render: formatMoney },
                  { title: "Thành tiền", dataIndex: "amount", align: "right", render: (value) => <strong>{formatMoney(value)}</strong> },
                ]}
              />
              <div className="border-t border-slate-100 pt-3 mt-2 space-y-2 text-sm"><div className="flex justify-between gap-2 text-slate-600"><span>Tổng tiền dịch vụ</span><span>{formatMoney(data.subtotal)}</span></div>{Number(data.discount) > 0 && <div className="flex justify-between gap-2 text-slate-600"><span>Giảm giá</span><span>−{formatMoney(data.discount)}</span></div>}<div className="flex justify-between gap-2 text-base font-bold"><span>Tổng thanh toán</span><span>{formatMoney(data.totalAmount)}</span></div></div>
            </section>
            {data.note && <section className="rounded-xl bg-slate-50 border border-slate-200 p-4"><h3 className="!mb-1 font-semibold text-slate-700">Ghi chú</h3><div className="whitespace-pre-wrap text-sm text-slate-600">{data.note}</div></section>}
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="!mt-0 !mb-3 font-bold text-base text-[#0f2240]">Lịch sử thanh toán</h3>
              {history.isError && <Alert type="error" showIcon title={errorMessage(history.error, "Không thể tải giao dịch")} action={<Button size="small" onClick={() => history.refetch()}>Thử lại</Button>} />}
              {history.isLoading && <Skeleton active paragraph={{ rows: 2 }} />}
              {history.isSuccess && (history.data.length ? <div className="space-y-2">{history.data.map((item) => <PaymentRow key={item.id} item={item} />)}</div> : <Empty description="Chưa có giao dịch thanh toán" image={Empty.PRESENTED_IMAGE_SIMPLE} />)}
            </section>
          </>}
        </div>
      </Drawer>
      {cash && <Modal
        title="Xác nhận đã thu tiền mặt" open onCancel={closeCash} onOk={() => payment.mutate(cash)}
        okText="Xác nhận đã thu" cancelText="Hủy" confirmLoading={payment.isPending}
        closable={!payment.isPending} maskClosable={!payment.isPending} keyboard={!payment.isPending}
        cancelButtonProps={{ disabled: payment.isPending }}
      >
        <p>Chỉ xác nhận khi bạn đã nhận đủ tiền cho hóa đơn {data?.invoiceNumber}.</p>
        <div className="mb-4 rounded-xl bg-slate-50 p-4"><span className="text-slate-500">Số tiền đã nhận</span><div className="font-bold text-2xl text-[#0f2240]">{formatMoney(cash.amount)}</div></div>
        {payment.isError && <Alert type="error" showIcon title={errorMessage(payment.error, "Chưa thể xác nhận thu tiền")} />}
      </Modal>}
    </>
  );
}

function PaymentRow({ item }: { item: InvoicePayment }) {
  const isSepay = item.paymentMetadata?.provider === "SEPAY";
  const method = isSepay ? "Chuyển khoản · SePay" : item.paymentMethod === "CASH" ? "Tiền mặt" : item.paymentMethod === "BANK_TRANSFER" ? "Chuyển khoản" : item.paymentMethod ?? "Thanh toán";
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
      <div className="flex items-start gap-3 min-w-0"><div className="flex shrink-0 items-center justify-center rounded-lg bg-blue-50 h-10 w-10 text-blue-600">{isSepay ? <BankOutlined /> : <DollarOutlined />}</div><div className="min-w-0"><div className="font-semibold">{method} {item.status === "COMPLETED" && <Tag color="green" className="!ml-1 !mr-0">Thành công</Tag>}</div><div className="mt-1 text-xs text-slate-500">{formatDateTime(item.transactionDate)}{item.creator?.username ? ` · ${item.creator.username}` : ""}</div><div className="break-all text-xs text-slate-500">{item.paymentMetadata?.paymentCode || item.referenceNumber || item.transactionCode || ""}</div>{item.description && <div className="text-xs text-slate-500">{item.description}</div>}</div></div>
      <strong className="text-emerald-700 sm:text-right tabular-nums whitespace-nowrap">+{formatMoney(item.amount)}</strong>
    </div>
  );
}
