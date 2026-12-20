import React from "react";
import { Card, Table, Tag, Typography, Empty } from "antd";
import { FileTextOutlined } from "@ant-design/icons";
import { Avatar } from "antd";
import { formatCurrency } from "../../../utils/helper";
import type { Contract } from "../../../types/contract";

const { Text } = Typography;

interface ContractServicesCardProps {
  contract: Contract;
}

const serviceColumns = [
  {
    title: "Tên dịch vụ",
    dataIndex: "serviceName",
    key: "serviceName",
    render: (text: string) => <Text strong className="text-[#0f2240]">{text}</Text>,
  },
  {
    title: "Đơn giá",
    dataIndex: "unitPrice",
    key: "unitPrice",
    align: "right" as const,
    render: (val: number) => (
      <Text className="font-semibold text-orange-600">{formatCurrency(val)}</Text>
    ),
  },
  {
    title: "Đơn vị",
    dataIndex: "unit",
    key: "unit",
    render: (unit: string) => <Tag color="blue" className="rounded-full">{unit}</Tag>,
  },
  {
    title: "Trạng thái",
    dataIndex: "isActive",
    key: "isActive",
    render: (isActive: boolean) => (
      <Tag color={isActive ? "success" : "default"} className="rounded-full">
        {isActive ? "Đang hoạt động" : "Tạm ngưng"}
      </Tag>
    ),
  },
];

const ContractServicesCard: React.FC<ContractServicesCardProps> = ({ contract }) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 p-2"
      title={
        <div className="flex items-center gap-2.5">
          <Avatar size="large" icon={<FileTextOutlined />} className="bg-indigo-50 text-indigo-500" />
          <div>
            <span className="font-extrabold text-[#0f2240] text-base">Dịch vụ đã đăng ký</span>
            <span className="text-xs text-gray-400 font-medium block">Các dịch vụ tiện ích kèm theo</span>
          </div>
        </div>
      }
    >
      {contract.contractServices && contract.contractServices.length === 0 ? (
        <Empty description="Chưa có dịch vụ nào được đăng ký" className="py-8" />
      ) : (
        <Table
          columns={serviceColumns}
          dataSource={contract.contractServices}
          rowKey="id"
          pagination={false}
          size="small"
          className="modern-table border border-gray-100 rounded-xl overflow-hidden"
        />
      )}
    </Card>
  );
};

export default ContractServicesCard;