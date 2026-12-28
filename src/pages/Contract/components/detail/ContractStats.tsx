import React from "react";
import {
  CalendarOutlined,
  DollarOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { Card, Flex, Tag, Typography } from "antd";
import dayjs from "dayjs";
import { ContractStatus, type Contract } from "../../../../types/contract";
import { formatCurrency } from "../../../../utils/helper";

const { Text } = Typography;

interface ContractStatsProps {
  contract: Contract;
}

export const ContractStats: React.FC<ContractStatsProps> = ({ contract }) => {
  const daysRemaining = dayjs(contract.endDate)
    .endOf("day")
    .diff(dayjs(), "day");

  const roomMeta = [
    contract.room?.name,
    contract.room?.floor !== undefined ? `Tầng ${contract.room.floor}` : null,
    contract.room?.area ? `${contract.room.area} m²` : null,
    contract.room?.capacity ? `${contract.room.capacity} người` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const renderDurationBadge = () => {
    if (contract.status !== ContractStatus.ACTIVE) return null;
    if (daysRemaining < 0) {
      return (
        <Tag color="error" className="!m-0">
          Quá hạn {Math.abs(daysRemaining)} ngày
        </Tag>
      );
    }
    if (daysRemaining <= 30) {
      return (
        <Tag color="warning" className="!m-0">
          Còn {daysRemaining} ngày
        </Tag>
      );
    }
    return (
      <Tag color="processing" className="!m-0">
        Còn {daysRemaining} ngày
      </Tag>
    );
  };

  const stats = [
    {
      key: "room",
      label: "Phòng thuê",
      value: contract.room?.roomCode || "N/A",
      subText: roomMeta || "Chưa cập nhật thông số phòng",
      icon: <HomeOutlined />,
      color: "#1677ff",
    },
    {
      key: "rent",
      label: "Giá thuê hàng tháng",
      value: formatCurrency(contract.monthlyRent),
      subText: `Hạn thu: Ngày ${contract.paymentDueDay} hàng tháng`,
      icon: <DollarOutlined />,
      color: "#10b981",
    },
    {
      key: "deposit",
      label: "Tiền đặt cọc",
      value: formatCurrency(contract.depositAmount),
      badge: contract.depositPaid ? (
        <Tag color="success" className="!m-0">
          Đã thu cọc
        </Tag>
      ) : (
        <Tag color="warning" className="!m-0">
          Chưa thu cọc
        </Tag>
      ),
      icon: <SafetyCertificateOutlined />,
      color: "#f59e0b",
    },
    {
      key: "duration",
      label: "Thời hạn hợp đồng",
      value: contract.durationMonths
        ? `${contract.durationMonths} tháng`
        : "N/A",
      badge: renderDurationBadge(),
      subText: `${dayjs(contract.startDate).format("DD/MM/YYYY")} → ${dayjs(contract.endDate).format("DD/MM/YYYY")}`,
      icon: <CalendarOutlined />,
      color: "#6366f1",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((item) => (
        <Card key={item.key} classNames={{ body: "!px-5 !py-4" }}>
          <Flex align="flex-start" justify="space-between" gap="small">
            <div className="min-w-0">
              <Text
                type="secondary"
                className="mb-1 block text-[13px] font-medium"
              >
                {item.label}
              </Text>
              <Flex align="center" gap={8} wrap>
                <span
                  className="text-[22px] font-bold leading-tight tabular-nums"
                  style={{ color: item.color }}
                >
                  {item.value}
                </span>
                {item.badge}
              </Flex>
              {item.subText && (
                <Text type="secondary" className="mt-1.5 block truncate text-xs" title={item.subText}>
                  {item.subText}
                </Text>
              )}
            </div>

            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
              style={{
                color: item.color,
                backgroundColor: `${item.color}18`,
              }}
            >
              {item.icon}
            </div>
          </Flex>
        </Card>
      ))}
    </div>
  );
};
