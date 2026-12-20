import { CheckCircleOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Card, Descriptions, Empty, Space } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { ContractStatus, type Contract } from "../../../types/contract";
import { formatDateTime } from "../../../utils/dataFormat";
import { formatCurrency } from "../../../utils/helper";
import { ContractStatusTag } from "./ContractStatusTag";

interface ContractCardListProps {
  contracts: Contract[];
  onConfirmContract: (id: number) => void;
}

export function ContractCardList({ contracts, onConfirmContract }: ContractCardListProps) {
  const navigate = useNavigate();
  if (!contracts.length) return <Empty description="Không có hợp đồng nào" />;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-3 pb-4">
      {contracts.map((contract) => (
        <Card
          key={contract.id}
          size="small"
          title={<span title={contract.contractNumber}>{contract.contractNumber}</span>}
          extra={<ContractStatusTag status={contract.status} />}
        >
          <Descriptions
            size="small"
            column={1}
            items={[
              { key: "room", label: "Phòng", children: contract.room?.roomCode ?? "—" },
              { key: "tenant", label: "Khách thuê", children: contract.tenant?.fullName ?? "—" },
              {
                key: "term",
                label: "Thời hạn",
                children: `${dayjs(contract.startDate).format("DD/MM/YYYY")} → ${dayjs(contract.endDate).format("DD/MM/YYYY")}`,
              },
              { key: "deposit", label: "Tiền cọc", children: formatCurrency(contract.depositAmount) },
              { key: "created", label: "Ngày tạo", children: formatDateTime(contract.createdAt) },
            ]}
          />
          <Space wrap className="mt-3">
            <Button
              icon={<EyeOutlined />}
              onClick={() => navigate(`/admin/contracts/${contract.id}`)}
            >
              Xem chi tiết
            </Button>
            {contract.status === ContractStatus.PENDING && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => onConfirmContract(contract.id)}
              >
                Kích hoạt
              </Button>
            )}
          </Space>
        </Card>
      ))}
    </div>
  );
}
