import React from "react";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  HomeOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { RoomStatus } from "../../types/room";

export interface RoomStatusConfigItem {
  label: string;
  detailLabel: string;
  color: string;
  tagColor: string;
  icon: React.ReactNode;
}

export const ROOM_STATUS_CONFIG: Record<RoomStatus, RoomStatusConfigItem> = {
  [RoomStatus.AVAILABLE]: {
    label: "Còn trống",
    detailLabel: "Còn trống",
    color: "#10b981",
    tagColor: "success",
    icon: <CheckCircleOutlined />,
  },
  [RoomStatus.OCCUPIED]: {
    label: "Đang thuê",
    detailLabel: "Đang thuê",
    color: "#f43f5e",
    tagColor: "error",
    icon: <HomeOutlined />,
  },
  [RoomStatus.MAINTENANCE]: {
    label: "Bảo trì",
    detailLabel: "Bảo trì",
    color: "#f59e0b",
    tagColor: "warning",
    icon: <SettingOutlined />,
  },
  [RoomStatus.INACTIVE]: {
    label: "Ngừng kinh doanh",
    detailLabel: "Ngừng kinh doanh",
    color: "#64748b",
    tagColor: "default",
    icon: <CloseCircleOutlined />,
  },
};
