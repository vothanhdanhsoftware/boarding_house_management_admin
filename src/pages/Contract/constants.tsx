import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import type { ReactNode } from "react";
import { ContractStatus } from "../../types/contract";

export interface ContractStatusConfig {
  label: string;
  color: string;
  hex: string;
  icon: ReactNode;
}

export const CONTRACT_STATUS_CONFIG: Record<
  ContractStatus,
  ContractStatusConfig
> = {
  [ContractStatus.DRAFT]: {
    label: "Bản nháp",
    color: "default",
    hex: "#64748b",
    icon: <SyncOutlined />,
  },
  [ContractStatus.PENDING]: {
    label: "Chờ kích hoạt",
    color: "warning",
    hex: "#f59e0b",
    icon: <ClockCircleOutlined />,
  },
  [ContractStatus.ACTIVE]: {
    label: "Đang hiệu lực",
    color: "success",
    hex: "#10b981",
    icon: <CheckCircleOutlined />,
  },
  [ContractStatus.EXPIRED]: {
    label: "Hết hạn",
    color: "error",
    hex: "#f43f5e",
    icon: <ExclamationCircleOutlined />,
  },
  [ContractStatus.TERMINATED]: {
    label: "Đã thanh lý",
    color: "default",
    hex: "#94a3b8",
    icon: <CloseCircleOutlined />,
  },
};

export const CONTRACT_STATUS_OPTIONS = Object.values(ContractStatus).map(
  (status) => ({
    value: status,
    label: CONTRACT_STATUS_CONFIG[status].label,
  }),
);
