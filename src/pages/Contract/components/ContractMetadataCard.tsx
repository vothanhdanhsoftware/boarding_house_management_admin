// src/pages/admin/contracts/components/ContractMetadataCard.tsx
import React from "react";
import { Card, Descriptions } from "antd";
import dayjs from "dayjs";
import type { Contract } from "../../../types/contract";

interface ContractMetadataCardProps {
  contract: Contract;
}

const ContractMetadataCard: React.FC<ContractMetadataCardProps> = ({ contract }) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 p-1.5"
    >
      <Descriptions column={1} size="small">
        <Descriptions.Item label="Ngày bắt đầu">
          <strong>{dayjs(contract.startDate).format("DD/MM/YYYY")}</strong>
        </Descriptions.Item>
        <Descriptions.Item label="Ngày kết thúc">
          <strong>{dayjs(contract.endDate).format("DD/MM/YYYY")}</strong>
        </Descriptions.Item>
        <Descriptions.Item label="Hạn thanh toán">
          <strong>Ngày {contract.paymentDueDay} hàng tháng</strong>
        </Descriptions.Item>
        {contract.maxOccupants && (
          <Descriptions.Item label="Số người tối đa">
            <strong>{contract.maxOccupants} người</strong>
          </Descriptions.Item>
        )}
        <Descriptions.Item label="Ghi chú">
          <div className="text-xs text-gray-500 max-h-20 overflow-y-auto">
            {contract.note || "Không có ghi chú."}
          </div>
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};

export default ContractMetadataCard;