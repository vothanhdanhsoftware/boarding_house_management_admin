import { Button, Dropdown, Space, Table, Tag, Typography } from "antd";

import type { ColumnsType } from "antd/es/table";

import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  HomeOutlined,
  MoreOutlined,
  SyncOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import type { Contract } from "../../../types/contract";
import { ContractStatus } from "../../../types/contract";
import { formatCurrency } from "../../../utils/helper";
import { formatDateTime } from "../../../utils/dataFormat";
import { useMemo } from "react";

const { Text } = Typography;

interface ContractTableProps {
  contracts: Contract[];
  onConfirmContract: (id: number) => void;
}

interface StatusConfig {
  color: string;
  icon: React.ReactNode;
  text: string;
}

export const ContractTable = ({
  contracts,
  onConfirmContract,
}: ContractTableProps) => {
  const navigate = useNavigate();

  const getStatusConfig = (status: ContractStatus): StatusConfig => {
    const statusMap: Record<ContractStatus, StatusConfig> = {
      [ContractStatus.ACTIVE]: {
        color: "success",
        icon: <CheckCircleOutlined />,
        text: "Đang hiệu lực",
      },

      [ContractStatus.PENDING]: {
        color: "warning",
        icon: <ClockCircleOutlined />,
        text: "Chờ kích hoạt",
      },

      [ContractStatus.EXPIRED]: {
        color: "error",
        icon: <ExclamationCircleOutlined />,
        text: "Hết hạn",
      },

      [ContractStatus.DRAFT]: {
        color: "default",
        icon: <SyncOutlined />,
        text: "Bản nháp",
      },

      [ContractStatus.TERMINATED]: {
        color: "default",
        icon: <CloseCircleOutlined />,
        text: "Đã thanh lý",
      },
    };

    return statusMap[status];
  };

  const getStatusTag = (status: ContractStatus) => {
    const config = getStatusConfig(status);

    return (
      <Tag
        color={config.color}
        icon={config.icon}
        className="rounded-full px-3 font-medium"
      >
        {config.text}
      </Tag>
    );
  };

  const columns = useMemo<ColumnsType<Contract>>(
    () => [
      {
        title: "Mã hợp đồng",
        dataIndex: "contractNumber",
        key: "contractNumber",
        width: 210,
        fixed: "left",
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
        render: (status: ContractStatus) => getStatusTag(status),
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
        fixed: "right",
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
    [onConfirmContract],
  );

  return (
    <Table
      rowKey="id"
      columns={columns}
      className="modern-table"
      dataSource={contracts}
      pagination={false}
      scroll={{ x: 1200 }}
    />
  );
};
