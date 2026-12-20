import React from "react";
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import type { ServiceSummary as ServiceSummaryData } from "../../../types/service";
import {
  SummaryCardGrid,
  type SummaryCardItem,
} from "../../../components/common/SummaryCardGrid";

interface ServiceSummaryProps {
  summary?: ServiceSummaryData;
  loading?: boolean;
  selectedIsActive?: boolean;
  onSelectIsActive?: (isActive: boolean | undefined) => void;
}

export const ServiceSummary: React.FC<ServiceSummaryProps> = ({
  summary,
  loading,
  selectedIsActive,
  onSelectIsActive,
}) => {
  const handleCardClick = (isActive?: boolean) => {
    if (!onSelectIsActive) return;
    if (isActive === undefined) {
      onSelectIsActive(undefined);
      return;
    }
    onSelectIsActive(selectedIsActive === isActive ? undefined : isActive);
  };

  const items: SummaryCardItem[] = [
    {
      key: "total",
      title: "Tổng dịch vụ",
      value: summary?.total ?? 0,
      icon: <AppstoreOutlined />,
      color: "#1677ff",
      isActive: selectedIsActive === undefined,
      onClick: onSelectIsActive ? () => handleCardClick(undefined) : undefined,
    },
    {
      key: "active",
      title: "Đang hoạt động",
      value: summary?.active ?? 0,
      icon: <CheckCircleOutlined />,
      color: "#10b981",
      isActive: selectedIsActive === true,
      onClick: onSelectIsActive ? () => handleCardClick(true) : undefined,
    },
    {
      key: "inactive",
      title: "Ngừng hoạt động",
      value: summary?.inactive ?? 0,
      icon: <CloseCircleOutlined />,
      color: "#f43f5e",
      isActive: selectedIsActive === false,
      onClick: onSelectIsActive ? () => handleCardClick(false) : undefined,
    },
  ];

  return (
    <SummaryCardGrid
      items={items}
      loading={loading}
      clickable={Boolean(onSelectIsActive)}
      minCardWidth={220}
    />
  );
};
