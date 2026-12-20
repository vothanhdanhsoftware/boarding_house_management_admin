import { Card, Empty, Skeleton } from "antd";
import dayjs from "dayjs";
import type { Contract } from "../../../../types/contract";
import { formatDateTime } from "../../../../utils/dataFormat";
import { formatCurrency } from "../../../../utils/helper";
import { ContractActions } from "./ContractActions";
import { ContractStatusTag } from "./ContractStatusTag";

interface ContractGridProps {
  contracts: Contract[];
  loading?: boolean;
  onConfirmContract: (id: number) => void;
}

export function ContractGrid({
  contracts,
  loading,
  onConfirmContract,
}: ContractGridProps) {
  if (loading) return <Skeleton active />;
  if (!contracts.length) return <Empty description="Không tìm thấy hợp đồng" />;

  return (
    <div className="grid gap-4 pb-4 grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))]">
      {contracts.map((contract) => (
        <Card
          key={contract.id}
          size="small"
          title={
            <span className="font-mono" title={contract.contractNumber}>
              {contract.contractNumber}
            </span>
          }
          extra={<ContractStatusTag status={contract.status} />}
        >
          <div className="truncate font-semibold">
            Phòng {contract.room?.roomCode ?? "—"}
          </div>
          <div className="mt-1 truncate text-slate-600">
            {contract.tenant?.fullName ?? "—"}
          </div>
          <div className="mt-2 text-sm text-slate-500">
            {dayjs(contract.startDate).format("DD/MM/YYYY")} →{" "}
            {dayjs(contract.endDate).format("DD/MM/YYYY")}
          </div>
          <div className="mt-1 font-semibold text-emerald-600">
            {formatCurrency(contract.depositAmount)}
            <span className="text-sm font-normal text-slate-500"> tiền cọc</span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Tạo lúc: {formatDateTime(contract.createdAt)}
          </div>
          <div className="mt-4 flex items-center justify-end border-t border-slate-100 pt-2">
            <ContractActions
              contract={contract}
              onConfirmContract={onConfirmContract}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}
