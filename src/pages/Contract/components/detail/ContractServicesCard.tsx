import React from "react";
import { Empty, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { FileTextOutlined } from "@ant-design/icons";
import type { Contract, ContractService } from "../../../../types/contract";
import type { ServiceUnit } from "../../../../types/service";
import { formatCurrency } from "../../../../utils/helper";
import { SERVICE_UNIT_CONFIG } from "../../../Service/constants";

const { Text } = Typography;

interface ContractServicesCardProps {
  contract: Contract;
}

const formatServiceUnit = (unit: string) =>
  SERVICE_UNIT_CONFIG[unit as ServiceUnit]?.label || unit;

const serviceColumns: ColumnsType<ContractService> = [
  {
    title: "Tên dịch vụ",
    dataIndex: "serviceName",
    key: "serviceName",
    width: "35%",
    render: (text: string) => <Text strong>{text}</Text>,
  },
  {
    title: "Đơn vị tính",
    dataIndex: "unit",
    key: "unit",
    width: "20%",
    align: "center",
    render: (unit: string) => (
      <Tag color="blue" className="!m-0">
        {formatServiceUnit(unit)}
      </Tag>
    ),
  },
  {
    title: "Đơn giá áp dụng",
    dataIndex: "unitPrice",
    key: "unitPrice",
    width: "25%",
    align: "right",
    render: (val: number, record) => (
      <Text strong className="text-emerald-600 tabular-nums">
        {formatCurrency(val)} / {formatServiceUnit(record.unit).toLowerCase()}
      </Text>
    ),
  },
  {
    title: "Trạng thái",
    dataIndex: "isActive",
    key: "isActive",
    width: "20%",
    align: "center",
    render: (isActive: boolean) => (
      <Tag color={isActive ? "success" : "default"} className="!m-0">
        {isActive ? "Đang áp dụng" : "Tạm ngưng"}
      </Tag>
    ),
  },
];

export const ContractServicesCard: React.FC<ContractServicesCardProps> = ({
  contract,
}) => {
  const services = contract.contractServices ?? [];

  return (
    <div className="flex flex-col gap-5">
      {services.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Chưa có dịch vụ nào được đăng ký"
        />
      ) : (
        <Table
          columns={serviceColumns}
          dataSource={services}
          rowKey="id"
          pagination={false}
          size="small"
          scroll={{ x: "max-content" }}
        />
      )}

      <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <FileTextOutlined />
          <span>Ghi chú hợp đồng</span>
        </div>
        <div className="whitespace-pre-wrap text-sm text-slate-700">
          {contract.note || "Không có ghi chú đính kèm cho hợp đồng này."}
        </div>
      </div>
    </div>
  );
};
