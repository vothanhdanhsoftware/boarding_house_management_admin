import { Button, Dropdown, Space, Table, Typography } from "antd";

import type { ColumnsType } from "antd/es/table";

import {
  CalendarOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  FileTextOutlined,
  HomeOutlined,
  MoreOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import type { Contract } from "../../../types/contract";
import { ContractStatus } from "../../../types/contract";
import { formatCurrency } from "../../../utils/helper";
import { formatDateTime } from "../../../utils/dataFormat";
import { ContractStatusTag } from "./ContractStatusTag";
import { useMemo } from "react";

const { Text } = Typography;

interface ContractTableProps {
  contracts: Contract[];
  fixedColumns: boolean;
  onConfirmContract: (id: number) => void;
}

export const ContractTable = ({
  contracts,
  fixedColumns,
  onConfirmContract,
}: ContractTableProps) => {
  const navigate = useNavigate();

  const columns = useMemo<ColumnsType<Contract>>(
    () => [
      {
        title: "Mã hợp đồng",
        dataIndex: "contractNumber",
        key: "contractNumber",
        width: 210,
        fixed: fixedColumns ? "left" : false,
        render: (text: string) => (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 shadow-sm">
              <FileTextOutlined />
            </div>
            <Text strong copyable className="text-indigo-700 font-mono">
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
        render: (_: string, record: Contract) => {
          const items = [
            {
              key: "detail",
              label: "Xem chi tiết",
              icon: <EyeOutlined />,
              onClick: () => {
                navigate(`/admin/contracts/${record.id}`);
              },
            },
          ];
          if (record.status === ContractStatus.PENDING) {
            items.push({
              key: "confirm",
              label: "Kích hoạt",
              icon: <CheckCircleOutlined />,
              onClick: () => {
                onConfirmContract(record.id);
              },
            });
          }

          return (
            <Dropdown menu={{ items }} trigger={["click"]}>
              <Button type="text" icon={<MoreOutlined />} />
            </Dropdown>
          );
        },
      },
    ],
    [fixedColumns, navigate, onConfirmContract],
  );

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={contracts}
      pagination={false}
      scroll={{ x: 1200 }}
    />
  );
};
