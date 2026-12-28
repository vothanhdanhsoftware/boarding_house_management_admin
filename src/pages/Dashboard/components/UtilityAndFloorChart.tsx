import React, { useMemo, useState } from "react";
import { Card, Flex, Segmented, Typography } from "antd";
import type { Invoice } from "../../../types/invoice";
import { RoomStatus, type Room } from "../../../types/room";
import { formatQuantity } from "../../Invoice/invoice-format";
import { ReactEChart, type DashboardEChartsOption } from "./ReactEChart";

const { Title, Text } = Typography;

interface UtilityAndFloorChartProps {
  year: number;
  invoices: Invoice[];
  rooms: Room[];
  loading?: boolean;
}

export const UtilityAndFloorChart: React.FC<UtilityAndFloorChartProps> = ({
  year,
  invoices,
  rooms,
  loading,
}) => {
  const [mode, setMode] = useState<"utility" | "floor">("utility");

  const utilityData = useMemo(() => {
    const valid = invoices.filter(
      (inv) => inv.billingYear === year && inv.status !== "CANCELLED",
    );

    const months = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const inMonth = valid.filter((inv) => inv.billingMonth === m);
      let kwh = 0;
      let m3 = 0;
      inMonth.forEach((inv) => {
        inv.services.forEach((svc) => {
          if (svc.serviceType === "ELECTRICITY") kwh += Number(svc.quantity || 0);
          if (svc.serviceType === "WATER") m3 += Number(svc.quantity || 0);
        });
      });
      return {
        label: `T${m}`,
        kwh: Math.round(kwh * 100) / 100,
        m3: Math.round(m3 * 100) / 100,
      };
    });

    const totalUsage = months.reduce((s, item) => s + item.kwh + item.m3, 0);
    return { months, totalUsage };
  }, [invoices, year]);

  const floorData = useMemo(() => {
    const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort(
      (a, b) => a - b,
    );

    return floors.map((floor) => {
      const inFloor = rooms.filter((r) => r.floor === floor);
      return {
        label: `Tầng ${floor}`,
        occupied: inFloor.filter((r) => r.status === RoomStatus.OCCUPIED).length,
        available: inFloor.filter((r) => r.status === RoomStatus.AVAILABLE).length,
        maintenance: inFloor.filter((r) => r.status === RoomStatus.MAINTENANCE)
          .length,
        inactive: inFloor.filter((r) => r.status === RoomStatus.INACTIVE).length,
      };
    });
  }, [rooms]);

  const utilityOption = useMemo<DashboardEChartsOption>(() => {
    return {
      tooltip: {
        trigger: "axis",
        backgroundColor: "#ffffff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        textStyle: { color: "#1e293b", fontSize: 12 },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [];
          const idx = (list[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const m = utilityData.months[idx];
          if (!m) return "";
          return `
            <div style="min-width:165px;padding:2px 4px">
              <div style="font-weight:700;margin-bottom:5px">${m.label}/${year}</div>
              <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px">
                <span style="color:#f59e0b">● Điện tiêu thụ:</span>
                <strong>${formatQuantity(m.kwh)} kWh</strong>
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px">
                <span style="color:#0ea5e9">● Nước tiêu thụ:</span>
                <strong>${formatQuantity(m.m3)} m³</strong>
              </div>
            </div>
          `;
        },
      },
      legend: {
        bottom: 0,
        icon: "roundRect",
        itemWidth: 12,
        itemHeight: 8,
        textStyle: { color: "#64748b", fontSize: 12 },
      },
      grid: {
        top: 24,
        left: 12,
        right: 12,
        bottom: 36,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: utilityData.months.map((m) => m.label),
        axisLine: { lineStyle: { color: "#e2e8f0" } },
        axisTick: { show: false },
        axisLabel: { color: "#64748b" },
      },
      yAxis: [
        {
          type: "value",
          name: "kWh",
          nameTextStyle: { color: "#94a3b8", fontSize: 11 },
          splitLine: { lineStyle: { color: "#f1f5f9", type: "dashed" } },
          axisLabel: { color: "#64748b", fontSize: 11 },
        },
        {
          type: "value",
          name: "m³",
          nameTextStyle: { color: "#94a3b8", fontSize: 11 },
          splitLine: { show: false },
          axisLabel: { color: "#0ea5e9", fontSize: 11 },
        },
      ],
      series: [
        {
          name: "Điện tiêu thụ (kWh)",
          type: "bar",
          barMaxWidth: 24,
          itemStyle: {
            color: "#f59e0b",
            borderRadius: [5, 5, 0, 0],
          },
          data: utilityData.months.map((m) => m.kwh),
        },
        {
          name: "Nước tiêu thụ (m³)",
          type: "line",
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 7,
          itemStyle: { color: "#0ea5e9" },
          lineStyle: { width: 2.5, color: "#0ea5e9" },
          areaStyle: {
            color: "rgba(14, 165, 233, 0.12)",
          },
          data: utilityData.months.map((m) => m.m3),
        },
      ],
    };
  }, [utilityData, year]);

  const floorOption = useMemo<DashboardEChartsOption>(() => {
    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: "#ffffff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        textStyle: { color: "#1e293b", fontSize: 12 },
      },
      legend: {
        bottom: 0,
        icon: "roundRect",
        itemWidth: 12,
        itemHeight: 8,
        textStyle: { color: "#64748b", fontSize: 12 },
      },
      grid: {
        top: 20,
        left: 12,
        right: 12,
        bottom: 36,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: floorData.map((f) => f.label),
        axisLine: { lineStyle: { color: "#e2e8f0" } },
        axisTick: { show: false },
        axisLabel: { color: "#64748b" },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        splitLine: { lineStyle: { color: "#f1f5f9", type: "dashed" } },
        axisLabel: { color: "#64748b", fontSize: 11 },
      },
      series: [
        {
          name: "Đang thuê",
          type: "bar",
          stack: "rooms",
          barMaxWidth: 34,
          itemStyle: { color: "#4f7cff" },
          data: floorData.map((f) => f.occupied),
        },
        {
          name: "Còn trống",
          type: "bar",
          stack: "rooms",
          barMaxWidth: 34,
          itemStyle: { color: "#10b981" },
          data: floorData.map((f) => f.available),
        },
        {
          name: "Bảo trì",
          type: "bar",
          stack: "rooms",
          barMaxWidth: 34,
          itemStyle: { color: "#f59e0b" },
          data: floorData.map((f) => f.maintenance),
        },
        {
          name: "Ngừng KD",
          type: "bar",
          stack: "rooms",
          barMaxWidth: 34,
          itemStyle: { color: "#94a3b8", borderRadius: [5, 5, 0, 0] },
          data: floorData.map((f) => f.inactive),
        },
      ],
    };
  }, [floorData]);

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <div>
            <Title level={5} className="!m-0">
              {mode === "utility"
                ? `Biến động tiêu thụ Điện · Nước năm ${year}`
                : "Phân bổ trạng thái phòng theo từng tầng"}
            </Title>
            <Text type="secondary" className="text-xs font-normal">
              {mode === "utility"
                ? "Theo dõi sản lượng kWh và m³ hàng tháng để sớm phát hiện bất thường"
                : "Số lượng phòng đang thuê, còn trống và bảo trì tại mỗi tầng"}
            </Text>
          </div>

          <Segmented<"utility" | "floor">
            size="small"
            value={mode}
            onChange={setMode}
            options={[
              { value: "utility", label: "Điện · Nước" },
              { value: "floor", label: "Phòng theo tầng" },
            ]}
          />
        </Flex>
      }
    >
      {mode === "utility" ? (
        <ReactEChart
          option={utilityOption}
          height={275}
          loading={loading}
          isEmpty={utilityData.totalUsage === 0 && !loading}
          emptyText={`Chưa có chỉ số tiêu thụ điện nước trong năm ${year}`}
        />
      ) : (
        <ReactEChart
          option={floorOption}
          height={275}
          loading={loading}
          isEmpty={floorData.length === 0 && !loading}
          emptyText="Chưa có dữ liệu tầng và phòng"
        />
      )}
    </Card>
  );
};
