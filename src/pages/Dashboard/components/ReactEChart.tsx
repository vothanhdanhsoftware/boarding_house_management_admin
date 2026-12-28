import React, { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import type {
  BarSeriesOption,
  LineSeriesOption,
  PieSeriesOption,
} from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import type {
  GridComponentOption,
  LegendComponentOption,
  TitleComponentOption,
  TooltipComponentOption,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { ComposeOption } from "echarts/core";
import { Empty, Skeleton } from "antd";

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer,
]);

export type DashboardEChartsOption = ComposeOption<
  | BarSeriesOption
  | LineSeriesOption
  | PieSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | TitleComponentOption
>;

interface ReactEChartProps {
  option: DashboardEChartsOption;
  height?: number;
  loading?: boolean;
  isEmpty?: boolean;
  emptyText?: string;
}

export const ReactEChart: React.FC<ReactEChartProps> = ({
  option,
  height = 280,
  loading = false,
  isEmpty = false,
  emptyText = "Chưa có dữ liệu thống kê",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || loading || isEmpty) return;

    const chart = echarts.init(el);
    chartRef.current = chart;

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, [loading, isEmpty]);

  useEffect(() => {
    if (!loading && !isEmpty && chartRef.current) {
      chartRef.current.setOption(option, { notMerge: true, lazyUpdate: true });
    }
  }, [option, loading, isEmpty]);

  if (loading) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center px-4"
      >
        <Skeleton active paragraph={{ rows: 5 }} />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50"
      >
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />
      </div>
    );
  }

  return <div ref={containerRef} style={{ width: "100%", height }} />;
};
