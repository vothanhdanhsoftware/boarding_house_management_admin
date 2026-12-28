import React from "react";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  HomeOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Card, Flex, Progress, Skeleton, Tag, Typography } from "antd";
import { formatMoney } from "../../Invoice/invoice-format";

const { Text } = Typography;

export interface DashboardRoomStats {
  total: number;
  occupied: number;
  available: number;
  maintenance: number;
  inactive: number;
  occupancyRate: number;
}

export interface DashboardBillingStats {
  totalBilled: number;
  totalPaid: number;
  totalOutstanding: number;
  collectionRate: number;
  billedRoomCount: number;
  activeRoomCount: number;
  openInvoiceCount: number;
  overdueCount: number;
}

interface DashboardKpiCardsProps {
  loading?: boolean;
  periodLabel: string;
  roomStats: DashboardRoomStats;
  billingStats: DashboardBillingStats;
  onNavigate: (path: string) => void;
}

export const DashboardKpiCards: React.FC<DashboardKpiCardsProps> = ({
  loading,
  periodLabel,
  roomStats,
  billingStats,
  onNavigate,
}) => {
  const debtColor = billingStats.overdueCount > 0 ? "#ef4444" : "#f59e0b";

  const cards = [
    {
      key: "occupancy",
      label: "Tỷ lệ lấp đầy phòng",
      value: `${roomStats.occupancyRate}%`,
      badge: (
        <Tag color="blue" className="!m-0">
          {roomStats.occupied}/{roomStats.total} phòng
        </Tag>
      ),
      progress: roomStats.occupancyRate,
      color: "#1677ff",
      icon: <HomeOutlined />,
      sub: `${roomStats.available} phòng trống${
        roomStats.maintenance > 0 ? ` · ${roomStats.maintenance} bảo trì` : ""
      }`,
      path: "/admin/rooms",
    },
    {
      key: "billed",
      label: `Phát sinh hóa đơn (${periodLabel})`,
      value: formatMoney(billingStats.totalBilled),
      badge:
        billingStats.activeRoomCount > 0 ? (
          <Tag
            color={
              billingStats.billedRoomCount >= billingStats.activeRoomCount
                ? "success"
                : "processing"
            }
            className="!m-0"
          >
            {billingStats.billedRoomCount}/{billingStats.activeRoomCount} phòng
          </Tag>
        ) : undefined,
      progress:
        billingStats.activeRoomCount > 0
          ? Math.min(
              100,
              Math.round(
                (billingStats.billedRoomCount / billingStats.activeRoomCount) *
                  100,
              ),
            )
          : 0,
      color: "#6366f1",
      icon: <WalletOutlined />,
      sub:
        billingStats.activeRoomCount > billingStats.billedRoomCount
          ? `Còn ${billingStats.activeRoomCount - billingStats.billedRoomCount} phòng đang thuê chưa lập HĐ`
          : "Đã lập đủ hóa đơn cho các phòng đang thuê",
      path: "/admin/invoices",
    },
    {
      key: "collected",
      label: `Thực thu (${periodLabel})`,
      value: formatMoney(billingStats.totalPaid),
      badge: (
        <Tag color="success" className="!m-0">
          {billingStats.collectionRate}%
        </Tag>
      ),
      progress: billingStats.collectionRate,
      color: "#10b981",
      icon: <CheckCircleOutlined />,
      sub: "Tổng thu tiền mặt & chuyển khoản SePay",
      path: "/admin/invoices",
    },
    {
      key: "outstanding",
      label: `Công nợ cần thu (${periodLabel})`,
      value: formatMoney(billingStats.totalOutstanding),
      badge:
        billingStats.overdueCount > 0 ? (
          <Tag color="error" className="!m-0">
            {billingStats.overdueCount} quá hạn
          </Tag>
        ) : billingStats.totalOutstanding === 0 &&
          billingStats.totalBilled > 0 ? (
          <Tag color="success" className="!m-0">
            Đã thu đủ
          </Tag>
        ) : undefined,
      progress:
        billingStats.totalBilled > 0
          ? Math.round(
              (billingStats.totalOutstanding / billingStats.totalBilled) * 100,
            )
          : 0,
      color: debtColor,
      icon: <ClockCircleOutlined />,
      sub:
        billingStats.openInvoiceCount > 0
          ? `${billingStats.openInvoiceCount} hóa đơn chưa tất toán`
          : "Không có công nợ tồn đọng trong kỳ",
      path: "/admin/invoices",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.key}
          hoverable
          onClick={() => onNavigate(card.path)}
          classNames={{ body: "!px-5 !py-4" }}
        >
          {loading ? (
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          ) : (
            <div>
              <Flex align="flex-start" justify="space-between" gap="small">
                <div className="min-w-0">
                  <Text
                    type="secondary"
                    className="mb-1 block text-[13px] font-medium"
                  >
                    {card.label}
                  </Text>
                  <Flex align="center" gap={8} wrap>
                    <span
                      className="text-[22px] font-bold leading-tight tabular-nums"
                      style={{ color: card.color }}
                    >
                      {card.value}
                    </span>
                    {card.badge}
                  </Flex>
                </div>
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                  style={{
                    color: card.color,
                    backgroundColor: `${card.color}18`,
                  }}
                >
                  {card.icon}
                </div>
              </Flex>

              <Progress
                percent={card.progress}
                showInfo={false}
                strokeColor={card.color}
                trailColor="#f1f5f9"
                size="small"
                className="!my-2"
              />

              <Text
                type="secondary"
                className="block truncate text-xs"
                title={card.sub}
              >
                {card.sub}
              </Text>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};
