import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { Tag } from "antd";
import { ContractStatus } from "../../../types/contract";

const statuses = {
  [ContractStatus.ACTIVE]: { color: "success", icon: <CheckCircleOutlined />, label: "Đang hiệu lực" },
  [ContractStatus.PENDING]: { color: "warning", icon: <ClockCircleOutlined />, label: "Chờ kích hoạt" },
  [ContractStatus.EXPIRED]: { color: "error", icon: <ExclamationCircleOutlined />, label: "Hết hạn" },
  [ContractStatus.DRAFT]: { color: "default", icon: <SyncOutlined />, label: "Bản nháp" },
  [ContractStatus.TERMINATED]: { color: "default", icon: <CloseCircleOutlined />, label: "Đã thanh lý" },
};

export function ContractStatusTag({ status }: { status: ContractStatus }) {
  const { color, icon, label } = statuses[status];
  return <Tag color={color} icon={icon}>{label}</Tag>;
}
