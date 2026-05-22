import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  HomeOutlined,
  SyncOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, Typography } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import type { Contract } from "../../../types/contract";
import { ContractStatus } from "../../../types/contract";
import { formatCurrency } from "../../../utils/helper";
import { formatDateTime } from "../../../utils/dataFormat";

const { Text } = Typography;

interface Props {
  contracts: Contract[];
  onConfirmContract: (id: number) => void;
}

interface StatusConfig {
  icon: React.ReactNode;
  text: string;
  bg: string;
  border: string;
  textColor: string;
}

const getStatusConfig = (status: ContractStatus): StatusConfig => {
  const statusMap: Record<ContractStatus, StatusConfig> = {
    [ContractStatus.ACTIVE]: {
      icon: <CheckCircleOutlined />,
      text: "Đang hiệu lực",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      textColor: "text-emerald-700",
    },
    [ContractStatus.PENDING]: {
      icon: <ClockCircleOutlined />,
      text: "Chờ kích hoạt",
      bg: "bg-amber-50",
      border: "border-amber-200",
      textColor: "text-amber-700",
    },
    [ContractStatus.EXPIRED]: {
      icon: <ExclamationCircleOutlined />,
      text: "Hết hạn",
      bg: "bg-red-50",
      border: "border-red-200",
      textColor: "text-red-700",
    },
    [ContractStatus.DRAFT]: {
      icon: <SyncOutlined />,
      text: "Bản nháp",
      bg: "bg-gray-50",
      border: "border-gray-200",
      textColor: "text-gray-500",
    },
    [ContractStatus.TERMINATED]: {
      icon: <CloseCircleOutlined />,
      text: "Đã thanh lý",
      bg: "bg-slate-50",
      border: "border-slate-200",
      textColor: "text-slate-500",
    },
  };
  return statusMap[status];
};

interface ContractCardProps {
  contract: Contract;
  onConfirmContract: (id: number) => void;
}

const InfoRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 28 }}>
    <span
      style={{
        width: 88,
        flexShrink: 0,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "#9ca3af",
      }}
    >
      {label}
    </span>
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      {children}
    </div>
  </div>
);

const ContractCard: React.FC<ContractCardProps> = ({
  contract,
  onConfirmContract,
}) => {
  const navigate = useNavigate();
  const status = getStatusConfig(contract.status);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        border: "1px solid #f1f5f9",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          padding: "14px 16px 12px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* File icon */}
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "#eef2ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6366f1",
            flexShrink: 0,
          }}
        >
          <FileTextOutlined />
        </div>

        {/* Mã HĐ + ngày — co lại, không đẩy badge */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontWeight: 700,
              fontFamily: "monospace",
              color: "#4338ca",
              fontSize: 14,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {contract.contractNumber}
          </div>
          <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 1 }}>
            {formatDateTime(contract.createdAt)}
          </div>
        </div>

        {/* Status badge — never shrinks */}
        <span
          className={`${status.bg} ${status.border} ${status.textColor}`}
          style={{
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            border: "1px solid",
            whiteSpace: "nowrap",
          }}
        >
          {status.icon}
          {status.text}
        </span>
      </div>

      {/* ── Divider ── */}
      <div style={{ height: 1, background: "#f8fafc", margin: "0 16px" }} />

      {/* ── Body: mỗi field 1 hàng ── */}
      <div
        style={{
          padding: "12px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <InfoRow label="Phòng">
          <HomeOutlined style={{ color: "#9ca3af", fontSize: 12 }} />
          <Text strong style={{ fontSize: 13 }}>
            {contract.room?.roomCode ?? "—"}
          </Text>
        </InfoRow>

        <InfoRow label="Khách thuê">
          <UserOutlined style={{ color: "#9ca3af", fontSize: 12 }} />
          <Text
            style={{
              fontSize: 13,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {contract.tenant?.fullName ?? "—"}
          </Text>
        </InfoRow>

        <InfoRow label="Thời hạn">
          <CalendarOutlined style={{ color: "#9ca3af", fontSize: 12 }} />
          <Text style={{ fontSize: 13 }}>
            {dayjs(contract.startDate).format("DD/MM/YYYY")}
            <span style={{ color: "#9ca3af", margin: "0 4px" }}>→</span>
            {dayjs(contract.endDate).format("DD/MM/YYYY")}
          </Text>
        </InfoRow>

        <InfoRow label="Tiền cọc">
          <Text strong style={{ fontSize: 13, color: "#f97316" }}>
            {formatCurrency(contract.depositAmount)}
          </Text>
        </InfoRow>
      </div>

      {/* ── Footer ── */}
      <div
        style={{
          padding: "4px 16px 16px",
          display: "flex",
          flexDirection: "row",
          gap: 8,
          overflowX: "auto", // Kích hoạt thanh cuộn ngang khi thừa nút
          whiteSpace: "nowrap", // Không cho chữ trong hàng bị xuống dòng
          scrollbarWidth: "none", // Ẩn thanh cuộn trên Firefox để nhìn đẹp hơn
          msOverflowStyle: "none",
        }}
      >
        <Button
          type="default"
          icon={<EyeOutlined />}
          style={{
            flex: "1 0 auto",
            borderRadius: 12,
            borderColor: "#c7d2fe",
            color: "#4f46e5",
            fontWeight: 500,
          }}
          onClick={() => navigate(`/admin/contracts/${contract.id}`)}
        >
          Xem chi tiết
        </Button>

        {contract.status === ContractStatus.PENDING && (
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            style={{
              flex: "1 0 auto",
              borderRadius: 12,
              background: "#10b981",
              borderColor: "#10b981",
              fontWeight: 500,
            }}
            onClick={() => onConfirmContract(contract.id)}
          >
            Kích hoạt
          </Button>
        )}
      </div>
    </div>
  );
};

export const ContractCardList: React.FC<Props> = ({
  contracts,
  onConfirmContract,
}) => {
  if (!contracts.length) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "64px 0",
          color: "#9ca3af",
        }}
      >
        <FileTextOutlined
          style={{ fontSize: 48, opacity: 0.3, marginBottom: 12 }}
        />
        <Text type="secondary">Không có hợp đồng nào</Text>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1">
      {contracts.map((contract) => (
        <ContractCard
          key={contract.id}
          contract={contract}
          onConfirmContract={onConfirmContract}
        />
      ))}
    </div>
  );
};
