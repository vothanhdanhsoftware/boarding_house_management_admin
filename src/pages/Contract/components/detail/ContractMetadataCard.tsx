import React from "react";
import { Avatar, Card, Descriptions, Flex, Typography, theme } from "antd";
import { CalendarOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Contract } from "../../../../types/contract";

const { Text } = Typography;

interface ContractMetadataCardProps {
  contract: Contract;
}

export const ContractMetadataCard: React.FC<ContractMetadataCardProps> = ({
  contract,
}) => {
  const { token } = theme.useToken();

  return (
    <Card
      title={
        <Flex align="center" gap={10} className="py-1">
          <Avatar
            shape="square"
            size={36}
            icon={<CalendarOutlined />}
            style={{
              backgroundColor: token.colorPrimaryBg,
              color: token.colorPrimary,
            }}
          />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">
              Thời hạn & thanh toán
            </div>
            <Text type="secondary" className="text-xs font-normal">
              Chu kỳ thu tiền và ghi chú hợp đồng
            </Text>
          </div>
        </Flex>
      }
    >
      <Descriptions
        column={1}
        bordered
        size="small"
        className="balanced-descriptions"
        styles={{
          label: { width: 145, whiteSpace: "nowrap" },
        }}
        items={[
          {
            key: "startDate",
            label: "Ngày bắt đầu",
            children: (
              <Text strong>
                {dayjs(contract.startDate).format("DD/MM/YYYY")}
              </Text>
            ),
          },
          {
            key: "endDate",
            label: "Ngày kết thúc",
            children: (
              <Text strong>{dayjs(contract.endDate).format("DD/MM/YYYY")}</Text>
            ),
          },
          {
            key: "paymentDueDay",
            label: "Hạn thanh toán",
            children: (
              <Text strong>Ngày {contract.paymentDueDay} hàng tháng</Text>
            ),
          },
          ...(contract.maxOccupants
            ? [
                {
                  key: "maxOccupants",
                  label: "Số người tối đa",
                  children: <Text strong>{contract.maxOccupants} người</Text>,
                },
              ]
            : []),
          {
            key: "note",
            label: "Ghi chú",
            children: (
              <Text type="secondary" className="text-xs">
                {contract.note || "Không có ghi chú."}
              </Text>
            ),
          },
        ]}
      />
    </Card>
  );
};
