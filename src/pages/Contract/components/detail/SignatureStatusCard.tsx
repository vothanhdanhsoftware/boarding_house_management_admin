import React from "react";
import { Avatar, Button, Card, Flex, Tag, Typography, theme } from "antd";
import { SafetyCertificateOutlined } from "@ant-design/icons";
import type { Contract } from "../../../../types/contract";
import { formatDateTime } from "../../../../utils/dataFormat";
import { getFullUrl } from "../../../../utils/helper";
import { useLandlordInfo } from "../../../../hooks/useSystemSettings";

const { Text } = Typography;

interface SignatureStatusCardProps {
  contract: Contract;
  onSign: () => void;
}

export const SignatureStatusCard: React.FC<SignatureStatusCardProps> = ({
  contract,
  onSign,
}) => {
  const { token } = theme.useToken();
  const landlord = useLandlordInfo();
  const isTenantSigned = Boolean(contract.tenantSignatureUrl);

  return (
    <Card
      title={
        <Flex align="center" gap={10} className="py-0.5">
          <Avatar
            shape="square"
            size={34}
            icon={<SafetyCertificateOutlined />}
            style={{
              backgroundColor: token.colorPrimaryBg,
              color: token.colorPrimary,
            }}
          />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">Chữ ký điện tử</div>
            <Text type="secondary" className="text-xs font-normal">
              Trạng thái xác nhận của hai bên
            </Text>
          </div>
        </Flex>
      }
      extra={
        <Tag color={isTenantSigned ? "success" : "warning"} className="!m-0">
          {isTenantSigned ? "Hoàn tất 2/2" : "Chờ khách ký 1/2"}
        </Tag>
      }
    >
      <Flex vertical gap={10}>
        {/* Bên A */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-3">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-400">
              Bên A · Cho thuê
            </div>
            <div className="truncate text-sm font-semibold text-slate-800">
              {landlord.name || "Chủ nhà trọ"}
            </div>
          </div>
          <Tag color="success" className="!m-0 shrink-0">
            Đã xác nhận
          </Tag>
        </div>

        {/* Bên B */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
          <Flex align="center" justify="space-between" gap={8}>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Bên B · Khách thuê
              </div>
              <div className="truncate text-sm font-semibold text-slate-800">
                {contract.tenant?.fullName || "Khách thuê"}
              </div>
            </div>
            <Tag
              color={isTenantSigned ? "success" : "warning"}
              className="!m-0 shrink-0"
            >
              {isTenantSigned ? "Đã ký" : "Chưa ký"}
            </Tag>
          </Flex>

          {isTenantSigned ? (
            <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 text-center">
              <img
                src={getFullUrl(contract.tenantSignatureUrl!)}
                alt="Chữ ký khách thuê"
                className="mx-auto h-14 max-h-14 object-contain"
              />
              <Text type="secondary" className="mt-1 block text-[11px]">
                Đã ký lúc:{" "}
                {contract.tenantSignedAt
                  ? formatDateTime(contract.tenantSignedAt)
                  : "Đã ghi nhận"}
              </Text>
            </div>
          ) : (
            <div className="mt-3">
              <Button
                type="primary"
                block
                icon={<SafetyCertificateOutlined />}
                onClick={onSign}
              >
                Thực hiện ký tên điện tử
              </Button>
            </div>
          )}
        </div>
      </Flex>
    </Card>
  );
};
