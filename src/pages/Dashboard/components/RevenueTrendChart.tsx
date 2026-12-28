import React, { useMemo } from "react";
import { Card, Flex, Space, Tag, Typography } from "antd";
import type { Invoice } from "../../../types/invoice";
import { balanceOf, formatMoney } from "../../Invoice/invoice-format";
import { ReactEChart, type DashboardEChartsOption } from "./ReactEChart";

const { Title, Text } = Typography;

interface RevenueTrendChartProps {
  year: number;
  selectedMonth: number;
  invoices: Invoice[];
  loading?: boolean;
}

const formatAxisVnd = (val: number) => {
  if (val === 0) return "0";
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)} tỷ`;
  if (val >= 1_000_000) return `${Math.round(val / 1_000_000)} tr`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
};

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({
  year,
  selectedMonth,
  invoices,
  loading,
}) => {
  const monthlyData = useMemo(() => {
    const valid = invoices.filter(
      (inv) => inv.billingYear === year && inv.status !== "CANCELLED",
    );

    const months = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const inMonth = valid.filter((inv) => inv.billingMonth === m);
      const billed = inMonth.reduce(
        (sum, inv) => sum + Number(inv.totalAmount),
        0,
      );
      const paid = inMonth.reduce(
        (sum, inv) => sum + Number(inv.paidAmount),
        0,
      );
      const outstanding = inMonth.reduce(
        (sum, inv) => sum + balanceOf(inv),
        0,
      );
      const rate = billed > 0 ? Math.round((paid / billed) * 100) : 0;
      return {
        month: m,
        label: `T${m}`,
        billed,
        paid,
        outstanding,
        rate,
      };
    });

    const yearBilled = months.reduce((s, item) => s + item.billed, 0);
    const yearPaid = months.reduce((s, item) => s + item.paid, 0);

    return { months, yearBilled, yearPaid };
  }, [invoices, year]);

  const option = useMemo<DashboardEChartsOption>(() => {
    const labels = monthlyData.months.map((m) => m.label);
    const paidSeries = monthlyData.months.map((m) => m.paid);
    const debtSeries = monthlyData.months.map((m) => m.outstanding);
    const rateSeries = monthlyData.months.map((m) => m.rate);

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: "#ffffff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        textStyle: { color: "#1e293b", fontSize: 12 },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [];
          const idx = (list[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const m = monthlyData.months[idx];
          if (!m) return "";
          return `
            <div style="min-width:190px;padding:2px 4px">
              <div style="font-weight:700;margin-bottom:6px;color:#0f172a">
                Tháng ${String(m.month).padStart(2, "0")}/${year}
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px">
                <span style="color:#64748b">Tổng phát sinh:</span>
                <strong>${formatMoney(m.billed)}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px">
                <span style="color:#10b981">● Đã thực thu:</span>
                <strong style="color:#10b981">${formatMoney(m.paid)}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px">
                <span style="color:#f59e0b">● Còn phải thu:</span>
                <strong style="color:#f59e0b">${formatMoney(m.outstanding)}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px;border-top:1px solid #f1f5f9;padding-top:4px;margin-top:4px">
                <span style="color:#4f7cff">Tỷ lệ thu hồi:</span>
                <strong style="color:#4f7cff">${m.rate}%</strong>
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
        top: 18,
        left: 12,
        right: 12,
        bottom: 36,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: labels,
        axisLine: { lineStyle: { color: "#e2e8f0" } },
        axisTick: { show: false },
        axisLabel: {
          color: (_: string, idx?: number) =>
            idx !== undefined && idx + 1 === selectedMonth
              ? "#4f7cff"
              : "#64748b",
          fontWeight: (_: string, idx?: number) =>
            idx !== undefined && idx + 1 === selectedMonth ? "bold" : "normal",
        },
      },
      yAxis: [
        {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9", type: "dashed" } },
          axisLabel: {
            color: "#64748b",
            fontSize: 11,
            formatter: formatAxisVnd,
          },
        },
        {
          type: "value",
          min: 0,
          max: 100,
          splitLine: { show: false },
          axisLabel: {
            color: "#94a3b8",
            fontSize: 11,
            formatter: "{value}%",
          },
        },
      ],
      series: [
        {
          name: "Đã thực thu",
          type: "bar",
          stack: "revenue",
          barMaxWidth: 26,
          itemStyle: {
            color: "#10b981",
            borderRadius: [0, 0, 0, 0],
          },
          data: paidSeries,
        },
        {
          name: "Còn phải thu",
          type: "bar",
          stack: "revenue",
          barMaxWidth: 26,
          itemStyle: {
            color: "#f59e0b",
            borderRadius: [5, 5, 0, 0],
          },
          data: debtSeries,
        },
        {
          name: "Tỷ lệ thu (%)",
          type: "line",
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 7,
          itemStyle: { color: "#4f7cff" },
          lineStyle: { width: 2.5, color: "#4f7cff" },
          data: rateSeries,
        },
      ],
    };
  }, [monthlyData, selectedMonth, year]);

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <div>
            <Title level={5} className="!m-0">
              Doanh thu & tiến độ thu tiền năm {year}
            </Title>
            <Text type="secondary" className="text-xs font-normal">
              So sánh thực thu, công nợ tồn đọng và tỷ lệ hoàn thành từng tháng
            </Text>
          </div>

          <Space wrap size={6}>
            <Tag color="blue" className="!m-0">
              Phát sinh năm: {formatMoney(monthlyData.yearBilled)}
            </Tag>
            <Tag color="success" className="!m-0">
              Thực thu năm: {formatMoney(monthlyData.yearPaid)}
            </Tag>
          </Space>
        </Flex>
      }
    >
      <ReactEChart
        option={option}
        height={300}
        loading={loading}
        isEmpty={monthlyData.yearBilled === 0 && !loading}
        emptyText={`Chưa có hóa đơn phát sinh trong năm ${year}`}
      />
    </Card>
  );
};
