import { Tag } from "antd";
import type { ContractStatus } from "../../../../types/contract";
import { CONTRACT_STATUS_CONFIG } from "../../constants";

export function ContractStatusTag({ status }: { status: ContractStatus }) {
  const { color, icon, label } = CONTRACT_STATUS_CONFIG[status];
  return (
    <Tag color={color} icon={icon} className="m-0 rounded-full">
      {label}
    </Tag>
  );
}
