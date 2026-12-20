import { CheckCircleOutlined, CloseCircleOutlined, StopOutlined, TeamOutlined, UserDeleteOutlined } from "@ant-design/icons";
import { Alert } from "antd";
import type { StatusSummary } from "../../types/statusSummary";
import { SummaryCardGrid } from "./SummaryCardGrid";

const statusAppearance = {
  ACTIVE: { icon: <CheckCircleOutlined />, color: "#10b981" },
  INACTIVE: { icon: <CloseCircleOutlined />, color: "#f43f5e" },
  RESIGNED: { icon: <UserDeleteOutlined />, color: "#64748b" },
  BLACKLISTED: { icon: <StopOutlined />, color: "#64748b" },
};

interface StatusSummaryCardsProps<Status extends keyof typeof statusAppearance> {
  title: string;
  labels: Record<Status, string>;
  summary?: StatusSummary<Status>;
  loading: boolean;
  selected?: Status;
  onSelect: (status?: Status) => void;
}

export function StatusSummaryCards<Status extends keyof typeof statusAppearance>({
  title, labels, summary, loading, selected, onSelect,
}: StatusSummaryCardsProps<Status>) {
  if (!summary && !loading) {
    return <Alert type="warning" title="Không tải được số liệu tổng quan" />;
  }

  const items = [
    {
      key: "total",
      title,
      value: summary?.total ?? 0,
      icon: <TeamOutlined />,
      color: "#1677ff",
      isActive: !selected,
      onClick: () => onSelect(),
    },
    ...(Object.keys(labels) as Status[]).map((status) => ({
      key: status,
      title: labels[status],
      value: summary?.counts[status] ?? 0,
      icon: statusAppearance[status].icon,
      color: statusAppearance[status].color,
      isActive: status === selected,
      onClick: () => onSelect(status === selected ? undefined : status),
    })),
  ];

  return <SummaryCardGrid items={items} loading={loading} clickable />;
}
