import React from "react";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import {
  ContractStatus,
  type ContractSummary as ContractSummaryData,
} from "../../../../types/contract";
import {
  SummaryCardGrid,
  type SummaryCardItem,
} from "../../../../components/common/SummaryCardGrid";

interface ContractSummaryProps {
  summary?: ContractSummaryData;
  loading?: boolean;
  selectedStatus?: ContractStatus;
  onSelectStatus?: (status: ContractStatus | undefined) => void;
}

const summaryCards: Array<
  Omit<SummaryCardItem, "value" | "isActive" | "onClick"> & {
    valueKey: keyof ContractSummaryData;
  }
> = [
  {
    key: "total",
    title: "Tổng hợp đồng",
    valueKey: "total",
    icon: <FileTextOutlined />,
    color: "#1677ff",
  },
  {
    key: ContractStatus.ACTIVE,
    title: "Đang hiệu lực",
    valueKey: "active",
    icon: <CheckCircleOutlined />,
    color: "#10b981",
  },
  {
    key: ContractStatus.PENDING,
    title: "Chờ kích hoạt",
    valueKey: "pending",
    icon: <ClockCircleOutlined />,
    color: "#f59e0b",
  },
  {
    key: ContractStatus.EXPIRED,
    title: "Hết hạn",
    valueKey: "expired",
    icon: <ExclamationCircleOutlined />,
    color: "#f43f5e",
  },
  {
    key: ContractStatus.DRAFT,
    title: "Bản nháp",
    valueKey: "draft",
    icon: <SyncOutlined />,
    color: "#64748b",
  },
  {
    key: ContractStatus.TERMINATED,
    title: "Đã thanh lý",
    valueKey: "terminated",
    icon: <CloseCircleOutlined />,
    color: "#94a3b8",
  },
];

export const ContractSummary: React.FC<ContractSummaryProps> = ({
  summary,
  loading,
  selectedStatus,
  onSelectStatus,
}) => {
  const handleCardClick = (status?: ContractStatus) => {
    if (!onSelectStatus) return;
    if (status === undefined) {
      onSelectStatus(undefined);
      return;
    }
    onSelectStatus(selectedStatus === status ? undefined : status);
  };

  const items: SummaryCardItem[] = summaryCards.map(({ valueKey, ...card }) => {
    const status =
      card.key === "total" ? undefined : (card.key as ContractStatus);
    return {
      ...card,
      value: summary?.[valueKey] ?? 0,
      isActive: selectedStatus === status,
      onClick: onSelectStatus
        ? () => handleCardClick(status)
        : undefined,
    };
  });

  return (
    <SummaryCardGrid
      items={items}
      loading={loading}
      clickable={Boolean(onSelectStatus)}
      minCardWidth={360}
    />
  );
};
