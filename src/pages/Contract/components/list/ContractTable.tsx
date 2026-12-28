import { Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useMemo } from "react";
import type { Contract, ContractStatus } from "../../../../types/contract";
import { formatDateTime } from "../../../../utils/dataFormat";
import { formatCurrency } from "../../../../utils/helper";
import { ContractActions } from "./ContractActions";
import { ContractStatusTag } from "./ContractStatusTag";

const { Text } = Typography;

interface ContractTableProps {
  contracts: Contract[];
  loading?: boolean;
  fixedColumns: boolean;
  onConfirmContract: (id: number) => void;
}

export const ContractTable = ({
  contracts,
  loading,
  fixedColumns,
  onConfirmContract,
}: ContractTableProps) => {
  const columns = useMemo<ColumnsType<Contract>>(
    () => [
      {
        title: "Mã hợp đồng",
        dataIndex: "contractNumber",
        key: "contractNumber",
        width: 250,
        fixed: fixedColumns ? "left" : false,
        render: (text: string) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500 shadow-sm">
              <FileTextOutlined />
            </div>
            <Text strong copyable className="whitespace-nowrap font-mono text-indigo-700">
              {text}
            </Text>
          </div>
        ),
      },
      {
        title: "Phòng",
        dataIndex: ["room", "roomCode"],
        key: "room",
        render: (text: string) => (
          <Space>
            <HomeOutlined className="text-gray-400" />
            <Text strong>{text}</Text>
          </Space>
        ),
      },
      {
        title: "Khách thuê",
        dataIndex: ["tenant", "fullName"],
        key: "tenant",
        render: (text: string) => (
          <Space>
            <UserOutlined className="text-gray-400" />
            <Text>{text}</Text>
          </Space>
        ),
      },
      {
        title: "Thời hạn",
        key: "duration",
        render: (_: string, record: Contract) => (
          <div className="flex flex-col">
            <Text>
              <CalendarOutlined className="mr-1" />
              {dayjs(record.startDate).format("DD/MM/YYYY")}
            </Text>
            <Text type="secondary">
              đến {dayjs(record.endDate).format("DD/MM/YYYY")}
            </Text>
          </div>
        ),
      },
      {
        title: "Tiền cọc",
        dataIndex: "depositAmount",
        key: "depositAmount",
        render: (val: number) => (
          <Text strong className="text-orange-600">
            {formatCurrency(val)}
          </Text>
        ),
      },
      {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
        render: (status: ContractStatus) => <ContractStatusTag status={status} />,
      },
      {
        title: "Ngày tạo",
        dataIndex: "createdAt",
        key: "createdAt",
        render: (createdAt: string) => <Text>{formatDateTime(createdAt)}</Text>,
      },
      {
        title: "Thao tác",
        key: "action",
        fixed: fixedColumns ? "right" : false,
        render: (_: string, record: Contract) => (
          <ContractActions
            contract={record}
            onConfirmContract={onConfirmContract}
          />
        ),
      },
    ],
    [fixedColumns, onConfirmContract],
  );

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={contracts}
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
};
