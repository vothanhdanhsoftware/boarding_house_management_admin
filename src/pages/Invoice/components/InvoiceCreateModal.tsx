import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, DatePicker, Form, Input, InputNumber, Modal, Select, Skeleton, Table } from "antd";
import { ThunderboltOutlined, HomeOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { invoiceApi } from "../../../api/invoice.api";
import type { BillingService, CreateInvoiceRequest } from "../../../types/invoice";
import { errorMessage, formatDate, formatMoney, formatQuantity, unitLabel } from "../invoice-format";

type FormValues = {
  roomId: number;
  period: Dayjs;
  electricCurrReading?: number;
  waterCurrReading?: number;
  note?: string;
};

type PreviewLine = {
  key: string;
  name: string;
  unit: string;
  unitPrice: number;
  previous: number | null;
  current: number | null;
  quantity: number | null;
  amount: number | null;
};

interface Props {
  period: Dayjs | null;
  onClose: () => void;
  onCreated: (id: number, period: Dayjs) => void;
}

function meterField(service: BillingService): "electricCurrReading" | "waterCurrReading" {
  return service.serviceType === "ELECTRICITY" ? "electricCurrReading" : "waterCurrReading";
}

export function InvoiceCreateModal({ period: initialPeriod, onClose, onCreated }: Props) {
  const [form] = Form.useForm<FormValues>();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const roomId = Form.useWatch("roomId", form);
  const period = Form.useWatch("period", form);
  const electricity = Form.useWatch("electricCurrReading", form);
  const water = Form.useWatch("waterCurrReading", form);
  const options = useQuery({ queryKey: ["invoice-billing-options"], queryFn: invoiceApi.billingOptions });
  const context = useQuery({
    queryKey: ["invoice-billing-context", roomId, period?.format("YYYY-MM")],
    queryFn: () => invoiceApi.billingContext(roomId, {
      billingMonth: period.month() + 1,
      billingYear: period.year(),
    }),
    enabled: Boolean(roomId && period),
    retry: false,
  });

  const create = useMutation({
    mutationFn: invoiceApi.create,
    onSuccess: ({ id }, variables) => {
      message.success("Đã lập hóa đơn");
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["invoice-billing-context"] });
      onCreated(id, dayjs().year(variables.billingYear).month(variables.billingMonth - 1).date(1));
    },
  });

  const data = context.data;
  const meters = data?.services.filter((service) => service.previousReading !== null) ?? [];
  const electricityMeters = meters.filter((service) => service.serviceType === "ELECTRICITY");
  const waterMeters = meters.filter((service) => service.serviceType === "WATER");
  const lines: PreviewLine[] = data ? [
    {
      key: "rent", name: "Tiền phòng", unit: "tháng", unitPrice: Number(data.monthlyRent),
      previous: null, current: null, quantity: 1, amount: Number(data.monthlyRent),
    },
    ...data.services.map((service) => {
      const previous = service.previousReading === null ? null : Number(service.previousReading);
      const current = previous === null ? null : meterField(service) === "electricCurrReading" ? electricity ?? null : water ?? null;
      const quantity = previous === null ? 1 : current === null || current < previous ? null : (Math.round(current * 1000) - Math.round(previous * 1000)) / 1000;
      return {
        key: String(service.serviceId), name: service.serviceName, unit: unitLabel(service.unit),
        unitPrice: Number(service.unitPrice), previous, current, quantity,
        amount: quantity === null ? null : Math.round(Math.round(Number(service.unitPrice) * 100) * Math.round(quantity * 1000) / 1000) / 100,
      };
    }),
  ] : [];
  const complete = lines.length > 0 && lines.every((line) => line.amount !== null);
  const total = lines.reduce((sum, line) => sum + (line.amount ?? 0), 0);

  const handleSubmit = (values: FormValues) => {
    if (!data || !complete) return;
    const request: CreateInvoiceRequest = {
      roomId: values.roomId,
      billingMonth: values.period.month() + 1,
      billingYear: values.period.year(),
      note: values.note?.trim() || undefined,
    };
    if (electricityMeters.length) request.electricCurrReading = values.electricCurrReading;
    if (waterMeters.length) request.waterCurrReading = values.waterCurrReading;
    create.mutate(request);
  };

  const renderMeter = (label: string, entries: BillingService[], name: "electricCurrReading" | "waterCurrReading") => {
    if (!entries.length) return null;
    const minimum = Math.max(...entries.map((service) => Number(service.previousReading)));
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="mb-1 font-semibold text-slate-700">{label}</div>
        <p className="mb-2 text-xs text-slate-500">Chỉ số kỳ trước {formatQuantity(minimum)} {unitLabel(entries[0].unit)}</p>
        <Form.Item name={name} label="Chỉ số mới" className="!mb-0" rules={[{
          required: true, message: `Nhập chỉ số ${label.toLowerCase()} mới`,
        }, {
          type: "number", min: minimum, max: 9999999.999, message: `Chỉ số mới phải từ ${formatQuantity(minimum)} trở lên`,
        }]}>
          <InputNumber className="!w-full" min={minimum} max={9999999.999} precision={3} placeholder={`Nhập chỉ số ${label.toLowerCase()}`} addonAfter={unitLabel(entries[0].unit)} />
        </Form.Item>
      </div>
    );
  };

  return (
    <Modal
      title={<span className="text-base font-semibold">Lập hóa đơn điện nước mới</span>}
      open
      width={800}
      onCancel={onClose}
      maskClosable={!create.isPending}
      closable={!create.isPending}
      keyboard={!create.isPending}
      footer={[
        <Button key="close" disabled={create.isPending} onClick={onClose}>Hủy</Button>,
        <Button key="save" type="primary" loading={create.isPending} disabled={!complete || context.isFetching} onClick={() => form.submit()}>Tạo hóa đơn</Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        disabled={create.isPending}
        initialValues={{ period: initialPeriod ?? dayjs() }}
        onFinish={handleSubmit}
        onValuesChange={(changed) => {
          create.reset();
          if ("roomId" in changed || "period" in changed) {
            form.resetFields(["electricCurrReading", "waterCurrReading"]);
          }
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-x-4 pt-3">
          <Form.Item name="roomId" label="Phòng / khách thuê" rules={[{ required: true, message: "Chọn phòng cần lập hóa đơn" }]}>
            <Select
              loading={options.isLoading}
              showSearch
              optionFilterProp="label"
              placeholder="Chọn phòng có hợp đồng đang hiệu lực"
              options={(options.data ?? []).map((option) => ({
                value: option.room.id,
                label: `${option.room.roomCode} · ${option.room.name} — ${option.tenant.fullName}`,
              }))}
              notFoundContent={options.isLoading ? "Đang tải..." : "Không có phòng đủ điều kiện"}
            />
          </Form.Item>
          <Form.Item name="period" label="Kỳ tính tiền" rules={[{ required: true, message: "Chọn kỳ tính tiền" }]}>
            <DatePicker picker="month" format="MM/YYYY" allowClear={false} className="!w-full" />
          </Form.Item>
        </div>
        {options.isError && <Alert className="mb-4" type="error" showIcon title={errorMessage(options.error, "Không thể tải danh sách phòng")} action={<Button size="small" onClick={() => options.refetch()}>Thử lại</Button>} />}
        {options.isSuccess && !options.data.length && <Alert type="info" showIcon className="mb-4" title="Chưa có phòng đang thuê với hợp đồng hiệu lực" />}
        {context.isFetching && <Skeleton active paragraph={{ rows: 4 }} />}
        {context.isError && <Alert className="mb-4" type="warning" showIcon title={errorMessage(context.error, "Không thể tải dữ liệu lập hóa đơn")} />}
        {data && !context.isFetching && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3 mb-4">
              <div className="flex items-center gap-3">
                <HomeOutlined className="text-xl text-blue-600" />
                <div><strong className="text-slate-800">{data.room.roomCode} · {data.tenant.fullName}</strong><div className="text-xs text-slate-500">Hợp đồng {data.contractNumber}</div></div>
              </div>
              <div className="text-xs text-slate-600">Hạn thanh toán <strong>{formatDate(data.dueDate)}</strong></div>
            </div>
            {meters.length > 0 && <div className="mb-4">
              <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-700"><ThunderboltOutlined /> Chỉ số điện nước</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {renderMeter("Điện", electricityMeters, "electricCurrReading")}
                {renderMeter("Nước", waterMeters, "waterCurrReading")}
              </div>
            </div>}
            <h3 className="mb-2 font-semibold text-slate-700">Chi tiết tiền phòng và dịch vụ</h3>
            <Table<PreviewLine>
              rowKey="key" size="small" bordered pagination={false} dataSource={lines}
              scroll={{ x: 530 }}
              columns={[
                { title: "Khoản thu", dataIndex: "name", render: (name: string, line) => <><strong>{name}</strong>{line.previous !== null && <div className="text-xs text-slate-500">{formatQuantity(line.previous)} → {line.current === null ? "—" : formatQuantity(line.current)}</div>}</> },
                { title: "Đơn giá", dataIndex: "unitPrice", align: "right", render: (value: number) => formatMoney(value) },
                { title: "SL", dataIndex: "quantity", align: "right", render: (value: number | null, line) => value === null ? "—" : `${formatQuantity(value)} ${line.unit}` },
                { title: "Thành tiền", dataIndex: "amount", align: "right", render: (value: number | null) => value === null ? "—" : <strong>{formatMoney(value)}</strong> },
              ]}
            />
            <div className="mt-3 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3">
              <span className="font-semibold text-slate-700">Tổng tiền dự kiến</span>
              <strong className="text-xl text-blue-600 tabular-nums">{complete ? formatMoney(total) : "—"}</strong>
            </div>
          </>
        )}
        <Form.Item name="note" label="Ghi chú" className="!mt-4 !mb-2">
          <Input.TextArea rows={2} placeholder="Nhập nội dung ghi chú nếu có" />
        </Form.Item>
        {create.isError && <Alert className="mt-3" type="error" showIcon title={errorMessage(create.error, "Lập hóa đơn không thành công")} />}
      </Form>
    </Modal>
  );
}
