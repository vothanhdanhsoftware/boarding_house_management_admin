import React, { useMemo } from "react";
import { ArrowRightOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Typography } from "antd";
import type { DashboardRoomStats } from "./DashboardKpiCards";
import { ReactEChart, type DashboardEChartsOption } from "./ReactEChart";

const { Title, Text } = Typography;

interface RoomOccupancyChartProps {
  roomStats: DashboardRoomStats;
  loading?: boolean;
  onNavigateRooms: () => void;
}

export const RoomOccupancyChart: React.FC<RoomOccupancyChartProps> = ({
  roomStats,
  loading,
  onNavigateRooms,
}) => {
  const items = useMemo(
    () => [
      {
        key: "occupied",
        name: "Đang thuê",
        value: roomStats.occupied,
        color: "#4f7cff",
      },
      {
        key: "available",
        name: "Còn trống",
        value: roomStats.available,
        color: "#10b981",
      },
      {
        key: "maintenance",
        name: "Đang bảo trì",
        value: roomStats.maintenance,
        color: "#f59e0b",
      },
      {
        key: "inactive",
        name: "Ngừng KD",
        value: roomStats.inactive,
        color: "#94a3b8",
      },
    ],
    [roomStats],
  );

  const option = useMemo<DashboardEChartsOption>(() => {
    return {
      title: {
        text: `${roomStats.occupancyRate}%`,
        subtext: "Lấp đầy",
        left: "center",
        top: "37%",
        textStyle: {
          fontSize: 22,
          fontWeight: 800,
          color: "#0f172a",
        },
        subtextStyle: {
          fontSize: 12,
          fontWeight: 500,
          color: "#64748b",
        },
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "#ffffff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        textStyle: { color: "#1e293b", fontSize: 12 },
        formatter: "{b}: <strong>{c} phòng</strong> ({d}%)",
      },
      series: [
        {
          name: "Trạng thái phòng",
          type: "pie",
          radius: ["58%", "82%"],
          center: ["50%", "48%"],
          itemStyle: {
            borderRadius: 6,
            borderColor: "#ffffff",
            borderWidth: 2,
          },
          label: { show: false },
          data: items.map((item) => ({
            name: item.name,
            value: item.value,
            itemStyle: { color: item.color },
          })),
        },
      ],
    };
  }, [items, roomStats.occupancyRate]);

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <Title level={5} className="!m-0">
            Tình trạng khai thác phòng
          </Title>
          <Button
            type="link"
            size="small"
            icon={<ArrowRightOutlined />}
            iconPosition="end"
            onClick={onNavigateRooms}
            className="!px-0"
          >
            Chi tiết
          </Button>
        </Flex>
      }
    >
      <ReactEChart
        option={option}
        height={195}
        loading={loading}
        isEmpty={roomStats.total === 0 && !loading}
        emptyText="Chưa có dữ liệu phòng"
      />

      <div className="mt-2 grid grid-cols-2 gap-2">
        {items.map((item) => {
          const pct =
            roomStats.total > 0
              ? Math.round((item.value / roomStats.total) * 100)
              : 0;
          return (
            <div
              key={item.key}
              className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
            >
              <Flex align="center" justify="space-between" gap={4}>
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </span>
                <Text type="secondary" className="text-[11px] tabular-nums">
                  {pct}%
                </Text>
              </Flex>
              <div className="mt-0.5 text-sm font-bold text-slate-800 tabular-nums">
                {item.value} phòng
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
