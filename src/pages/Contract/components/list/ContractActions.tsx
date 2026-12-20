import { CheckCircleOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Space } from "antd";
import { useNavigate } from "react-router-dom";
import { ContractStatus, type Contract } from "../../../../types/contract";

interface ContractActionsProps {
  contract: Contract;
  onConfirmContract: (id: number) => void;
}

export function ContractActions({
  contract,
  onConfirmContract,
}: ContractActionsProps) {
  const navigate = useNavigate();

  return (
    <Space size="small">
      <Button
        type="text"
        icon={<EyeOutlined />}
        title="Xem chi tiết"
        onClick={() => navigate(`/admin/contracts/${contract.id}`)}
      />
      {contract.status === ContractStatus.PENDING && (
        <Popconfirm
          title="Kích hoạt hợp đồng này?"
          description="Hợp đồng sẽ chuyển sang trạng thái Đang hiệu lực."
          okText="Kích hoạt"
          cancelText="Hủy"
          onConfirm={() => onConfirmContract(contract.id)}
        >
          <Button
            type="text"
            icon={<CheckCircleOutlined />}
            title="Kích hoạt"
          />
        </Popconfirm>
      )}
    </Space>
  );
}
