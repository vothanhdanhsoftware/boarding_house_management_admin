import React from "react";
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  HomeOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  RoomStatus,
  type RoomSummary as RoomSummaryData,
} from "../../../types/room";
import {
  SummaryCardGrid,
  type SummaryCardItem,
} from "../../../components/common/SummaryCardGrid";

interface RoomSummaryProps {
  summary?: RoomSummaryData;
  loading?: boolean;
  selectedStatus?: RoomStatus;
  onSelectStatus?: (status: RoomStatus | undefined) => void;
}

export const RoomSummary: React.FC<RoomSummaryProps> = ({
  summary,
  loading,
  selectedStatus,
  onSelectStatus,
}) => {
  const handleCardClick = (status?: RoomStatus) => {
    if (!onSelectStatus) return;
    if (status === undefined) {
      onSelectStatus(undefined);
      return;
    }
    onSelectStatus(selectedStatus === status ? undefined : status);
  };

  const items: SummaryCardItem[] = [
    {
      key: "total",
      title: "Tổng số phòng",
      value: summary?.total ?? 0,
      icon: <AppstoreOutlined />,
      color: "#1677ff",
      isActive: selectedStatus === undefined,
      onClick: onSelectStatus ? () => handleCardClick(undefined) : undefined,
    },
    {
      key: "available",
      title: "Còn trống",
      value: summary?.available ?? 0,
      icon: <CheckCircleOutlined />,
      color: "#10b981",
      isActive: selectedStatus === RoomStatus.AVAILABLE,
      onClick: onSelectStatus
        ? () => handleCardClick(RoomStatus.AVAILABLE)
        : undefined,
    },
    {
      key: "occupied",
      title: "Đang thuê",
      value: summary?.occupied ?? 0,
      icon: <HomeOutlined />,
      color: "#f43f5e",
      isActive: selectedStatus === RoomStatus.OCCUPIED,
      onClick: onSelectStatus
        ? () => handleCardClick(RoomStatus.OCCUPIED)
        : undefined,
    },
    {
      key: "maintenance",
      title: "Bảo trì",
      value: summary?.maintenance ?? 0,
      icon: <SettingOutlined />,
      color: "#f59e0b",
      isActive: selectedStatus === RoomStatus.MAINTENANCE,
      onClick: onSelectStatus
        ? () => handleCardClick(RoomStatus.MAINTENANCE)
        : undefined,
    },
    {
      key: "inactive",
      title: "Ngừng kinh doanh",
      value: summary?.inactive ?? 0,
      icon: <CloseCircleOutlined />,
      color: "#64748b",
      isActive: selectedStatus === RoomStatus.INACTIVE,
      onClick: onSelectStatus
        ? () => handleCardClick(RoomStatus.INACTIVE)
        : undefined,
    },
  ];

  return (
    <SummaryCardGrid
      items={items}
      loading={loading}
      clickable={Boolean(onSelectStatus)}
      minCardWidth={180}
    />
  );
};
