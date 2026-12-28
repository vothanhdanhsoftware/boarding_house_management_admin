import React, { useState } from "react";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  FileAddOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Flex,
  Skeleton,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Contract } from "../../../types/contract";
import type { Invoice } from "../../../types/invoice";
import { formatCurrency } from "../../../utils/helper";
import {
  balanceOf,
  formatDate,
  formatMoney,
  invoiceStatuses,
} from "../../Invoice/invoice-format";

const { Title, Text } = Typography;

interface BillingActionCardProps {
  loading?: boolean;
  periodLabel: string;
  unpaidInvoices: Invoice[];
  unbilledContracts: Contract[];
  onOpenInvoice: (invoiceId: number) => void;
  onCreateInvoice: () => void;
  onNavigateInvoices: () => void;
}

export const BillingActionCard: React.FC<BillingActionCardProps> = ({
  loading,
  periodLabel,
  unpaidInvoices,
  unbilledContracts,
  onOpenInvoice,
  onCreateInvoice,
  onNavigateInvoices,
}) => {
  const [activeTab, setActiveTab] = useState<"unpaid" | "unbilled">("unpaid");

  const unpaidColumns: ColumnsType<Invoice> = [
    {
      title: "Phòng / Khách thuê",
      key: "room",
      render: (_, row) => (
        <div>
          <Text strong className="text-indigo-700">
            {row.contract.room.roomCode}
          </Text>
          <span className="text-slate-600">
            {" "}
            · {row.contract.tenant.fullName}
          </span>
          <div className="font-mono text-xs text-slate-400">
            {row.invoiceNumber}
          </div>
        </div>
      ),
    },
    {
      title: "Hạn TT",
      dataIndex: "dueDate",
      key: "dueDate",
      width: 105,
      render: (val: string) => (
        <span className="text-xs tabular-nums">{formatDate(val)}</span>
      ),
    },
    {
      title: "Còn phải thu",
      key: "balance",
      align: "right",
      width: 135,
      render: (_, row) => (
        <Text
          strong
          className={`tabular-nums ${
            row.status === "OVERDUE" ? "text-red-600" : "text-amber-600"
          }`}
        >
          {formatMoney(balanceOf(row))}
        </Text>
      ),
    },
    {
      title: "Trạng thái",
      key: "status",
      width: 145,
      align: "center",
      render: (_, row) => (
        <Tag color={invoiceStatuses[row.status].color} className="!m-0">
          {invoiceStatuses[row.status].label}
        </Tag>
      ),
    },
    {
      title: "",
      key: "action",
      width: 52,
      align: "center",
      render: (_, row) => (
        <Tooltip title="Xem & thu tiền">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => onOpenInvoice(row.id)}
          />
        </Tooltip>
      ),
    },
  ];

  const unbilledColumns: ColumnsType<Contract> = [
    {
      title: "Phòng",
      key: "room",
      width: 120,
      render: (_, c) => (
        <Text strong className="text-indigo-700">
          {c.room?.roomCode || `#${c.roomId}`}
        </Text>
      ),
    },
    {
      title: "Khách thuê",
      key: "tenant",
      render: (_, c) => (
        <div>
          <Text strong>{c.tenant?.fullName || "—"}</Text>
          <div className="font-mono text-xs text-slate-400">
            {c.contractNumber}
          </div>
        </div>
      ),
    },
    {
      title: "Giá thuê phòng",
      dataIndex: "monthlyRent",
      key: "monthlyRent",
      align: "right",
      render: (val: number) => (
        <Text className="tabular-nums">{formatCurrency(val)}</Text>
      ),
    },
    {
      title: "Ngày thu",
      dataIndex: "paymentDueDay",
      key: "paymentDueDay",
      align: "center",
      width: 110,
      render: (day: number) => (
        <Tag color="blue" className="!m-0">
          Ngày {day || 5}
        </Tag>
      ),
    },
    {
      title: "",
      key: "action",
      width: 125,
      align: "right",
      render: () => (
        <Button
          type="primary"
          ghost
          size="small"
          icon={<PlusOutlined />}
          onClick={onCreateInvoice}
        >
          Lập hóa đơn
        </Button>
      ),
    },
  ];

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <Title level={5} className="!m-0">
            Theo dõi thu tiền & lập hóa đơn ({periodLabel})
          </Title>
          <Button
            type="link"
            size="small"
            icon={<ArrowRightOutlined />}
            iconPosition="end"
            onClick={onNavigateInvoices}
            className="!px-0"
          >
            Quản lý hóa đơn
          </Button>
        </Flex>
      }
      styles={{ body: { paddingTop: 6 } }}
    >
      {loading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as "unpaid" | "unbilled")}
          items={[
            {
              key: "unpaid",
              label: (
                <span className="flex items-center gap-1.5 font-medium">
                  <ClockCircleOutlined />
                  <span>Hóa đơn chờ thu</span>
                  <Tag
                    color={unpaidInvoices.length > 0 ? "warning" : "success"}
                    className="!m-0"
                  >
                    {unpaidInvoices.length}
                  </Tag>
                </span>
              ),
              children:
                unpaidInvoices.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-8 text-center">
                    <CheckCircleOutlined className="mb-2 text-2xl text-emerald-500" />
                    <div className="text-sm font-semibold text-slate-700">
                      Không có hóa đơn tồn đọng trong {periodLabel}
                    </div>
                    <Text type="secondary" className="text-xs">
                      Tất cả hóa đơn đã lập trong kỳ đều đã được thanh toán đầy
                      đủ.
                    </Text>
                  </div>
                ) : (
                  <Table<Invoice>
                    rowKey="id"
                    size="small"
                    columns={unpaidColumns}
                    dataSource={unpaidInvoices.slice(0, 6)}
                    pagination={false}
                    scroll={{ x: 520 }}
                  />
                ),
            },
            {
              key: "unbilled",
              label: (
                <span className="flex items-center gap-1.5 font-medium">
                  <FileAddOutlined />
                  <span>Phòng chưa lập HĐ</span>
                  <Tag
                    color={
                      unbilledContracts.length > 0 ? "processing" : "default"
                    }
                    className="!m-0"
                  >
                    {unbilledContracts.length}
                  </Tag>
                </span>
              ),
              children:
                unbilledContracts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                    <CheckCircleOutlined className="mb-2 text-2xl text-emerald-500" />
                    <div className="text-sm font-semibold text-slate-700">
                      Đã lập đủ hóa đơn cho tất cả phòng đang thuê
                    </div>
                    <Text type="secondary" className="text-xs">
                      Không còn phòng đang hiệu lực nào bị sót hóa đơn trong{" "}
                      {periodLabel}.
                    </Text>
                  </div>
                ) : (
                  <Table<Contract>
                    rowKey="id"
                    size="small"
                    columns={unbilledColumns}
                    dataSource={unbilledContracts.slice(0, 6)}
                    pagination={false}
                    scroll={{ x: 480 }}
                  />
                ),
            },
          ]}
        />
      )}
    </Card>
  );
};
