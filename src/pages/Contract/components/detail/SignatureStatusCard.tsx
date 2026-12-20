import React from "react";
import { Card, Tag, Button, Typography } from "antd";
import { SafetyCertificateOutlined } from "@ant-design/icons";
import { Avatar } from "antd";
import { getFullUrl } from "../../../utils/helper";
import { formatDateTime } from "../../../utils/dataFormat";
import type { Contract } from "../../../types/contract";

const { Text } = Typography;

interface SignatureStatusCardProps {
  contract: Contract;
  onSign: () => void;
}

const SignatureStatusCard: React.FC<SignatureStatusCardProps> = ({
  contract,
  onSign,
}) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 p-2"
      title={
        <div className="flex items-center gap-2.5">
          <Avatar
            size="large"
            icon={<SafetyCertificateOutlined />}
            className="bg-indigo-50 text-indigo-500"
          />
          <div>
            <span className="font-extrabold text-[#0f2240] text-base block leading-tight">
              Chữ ký điện tử
            </span>
            <span className="text-xs text-gray-400 font-medium">
              Hiện trạng ký kết hợp đồng
            </span>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Landlord signature */}
        <div className="p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Đại diện Bên A (Cho Thuê)
            </span>
            <Tag color="success" className="rounded-full m-0 scale-90">
              Đã ký
            </Tag>
          </div>
          <Text strong className="text-[#0f2240] block">
            Chủ nhà trọ
          </Text>
          <Text type="secondary" className="text-xs block">
            Xác thực hệ thống tự động
          </Text>
        </div>

        {/* Tenant signature */}
        <div className="p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Đại diện Bên B (Thuê Nhà)
            </span>
            {contract.tenantSignatureUrl ? (
              <Tag color="success" className="rounded-full m-0 scale-90">
                Đã ký
              </Tag>
            ) : (
              <Tag color="warning" className="rounded-full m-0 scale-90">
                Chưa ký
              </Tag>
            )}
          </div>
          <Text strong className="text-[#0f2240] block">
            {contract.tenant?.fullName}
          </Text>

          {contract.tenantSignatureUrl ? (
            <div className="mt-3 bg-white p-2 border border-gray-100 rounded-xl text-center shadow-inner">
              <img
                src={getFullUrl(contract.tenantSignatureUrl)}
                alt="Chữ ký khách thuê"
                className="h-16 max-h-16 mx-auto object-contain"
              />
              <Text type="secondary" className="text-[10px] block mt-1">
                Ký vào lúc:{" "}
                {contract.tenantSignedAt
                  ? formatDateTime(contract.tenantSignedAt)
                  : "Chưa ghi nhận"}
              </Text>
            </div>
          ) : (
            <div className="mt-3 text-center">
              <Text type="secondary" className="text-xs italic block mb-3">
                Khách thuê chưa ký số hợp đồng này.
              </Text>
              <Button
                type="dashed"
                icon={<SafetyCertificateOutlined />}
                onClick={onSign}
                className="w-full rounded-xl text-xs font-bold border-green-300 text-green-700 hover:text-green-800 hover:border-green-400"
              >
                Thực hiện ký tên ngay
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default SignatureStatusCard;
