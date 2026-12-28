import React, { useMemo, useState } from "react";
import { Card, Flex, Segmented, Typography } from "antd";
import type { Invoice } from "../../../types/invoice";
import { formatMoney } from "../../Invoice/invoice-format";
import { ReactEChart, type DashboardEChartsOption } from "./ReactEChart";

const { Title, Text } = Typography;

interface RevenueStructureChartProps {
  year: number;
  selectedMonth: number;
  periodLabel: string;
  invoices: Invoice[];
  loading?: boolean;
}

const CATEGORIES = [
  { key: "rent", name: "Tiền thuê phòng", color: "#4f7cff" },
  { key: "electricity", name: "Tiền điện", color: "#f59e0b" },
  { key: "water", name: "Tiền nước", color: "#06b6d4" },
  { key: "other", name: "Dịch vụ khác", color: "#8b5cf6" },
] as const;

export const RevenueStructureChart: React.FC<RevenueStructureChartProps> = ({
  year,
  selectedMonth,
  periodLabel,
  invoices,
  loading,
}) => {
  const [scope, setScope] = useState<"month" | "year">("month");

  const breakdown = useMemo(() => {
    const filtered = invoices.filter((inv) => {
      if (inv.status === "CANCELLED" || inv.billingYear !== year) return false;
      return scope === "year" ? true : inv.billingMonth === selectedMonth;
    });

    let rent = 0;
    let electricity = 0;
    let water = 0;
    let other = 0;

    filtered.forEach((inv) => {
      rent += Number(inv.roomRent || 0);
      inv.services.forEach((svc) => {
        const amt = Number(svc.amount || 0);
        if (svc.serviceType === "ELECTRICITY") electricity += amt;
        else if (svc.serviceType === "WATER") water += amt;
        else other += amt;
      });
    });

    const values: Record<(typeof CATEGORIES)[number]["key"], number> = {
      rent,
      electricity,
      water,
      other,
    };

    const total = rent + electricity + water + other;

    const items = CATEGORIES.map((cat) => ({
      ...cat,
      value: values[cat.key],
      pct: total > 0 ? Math.round((values[cat.key] / total) * 100) : 0,
    }));

    return { items, total };
  }, [invoices, scope, selectedMonth, year]);

  const option = useMemo<DashboardEChartsOption>(() => {
    return {
      title: {
        text: scope === "month" ? "Tổng kỳ" : `Năm ${year}`,
        subtext: formatMoney(breakdown.total),
        left: "center",
        top: "38%",
        textStyle: {
          fontSize: 12,
          fontWeight: 500,
          color: "#64748b",
        },
        subtextStyle: {
          fontSize: 13,
          fontWeight: 700,
          color: "#0f172a",
        },
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "#ffffff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        textStyle: { color: "#1e293b", fontSize: 12 },
        formatter: (param: unknown) => {
          const p = param as {
            name?: string;
            value?: number;
            percent?: number;
          };
          return `<strong>${p.name ?? ""}</strong><br/>${formatMoney(p.value ?? 0)} (${p.percent ?? 0}%)`;
        },
      },
      series: [
        {
          name: "Cơ cấu thu",
          type: "pie",
          radius: ["56%", "80%"],
          center: ["50%", "48%"],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: "#ffffff",
            borderWidth: 2,
          },
          label: { show: false },
          data: breakdown.items.map((item) => ({
            name: item.name,
            value: item.value,
            itemStyle: { color: item.color },
          })),
        },
      ],
    };
  }, [breakdown, scope, year]);

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <Title level={5} className="!m-0">
            Cơ cấu nguồn thu
          </Title>
          <Segmented<"month" | "year">
            size="small"
            value={scope}
            onChange={setScope}
            options={[
              { value: "month", label: periodLabel },
              { value: "year", label: `Năm ${year}` },
            ]}
          />
        </Flex>
      }
    >
      <ReactEChart
        option={option}
        height={195}
        loading={loading}
        isEmpty={breakdown.total === 0 && !loading}
        emptyText="Chưa có dữ liệu nguồn thu"
      />

      <div className="mt-2 grid grid-cols-2 gap-2">
        {breakdown.items.map((item) => (
          <div
            key={item.key}
            className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
          >
            <Flex align="center" justify="space-between" gap={4}>
              <span className="flex items-center gap-1.5 truncate text-xs text-slate-500">
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.name}</span>
              </span>
              <Text type="secondary" className="text-[11px] tabular-nums">
                {item.pct}%
              </Text>
            </Flex>
            <div className="mt-0.5 truncate text-xs font-bold text-slate-800 tabular-nums">
              {formatMoney(item.value)}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
