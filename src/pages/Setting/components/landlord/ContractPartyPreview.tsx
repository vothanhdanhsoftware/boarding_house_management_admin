import React from "react";
import { Alert, Card, Typography } from "antd";
import type { LandlordFormValues } from "../../../../types/setting";

const { Text } = Typography;

interface ContractPartyPreviewProps {
  values?: LandlordFormValues;
}

const Line: React.FC<{ label: string; value?: string; fallback: string }> = ({
  label,
  value,
  fallback,
}) => (
  <div>
    - {label}: <strong>{value?.trim() || <Text type="secondary">{fallback}</Text>}</strong>
  </div>
);

export const ContractPartyPreview: React.FC<ContractPartyPreviewProps> = ({
  values,
}) => (
  <Card title="Xem trước trên hợp đồng">
    <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-3 text-[13px] leading-6 text-slate-700">
      <div className="mb-1 font-bold uppercase text-slate-800">
        Bên A (Bên Cho Thuê):
      </div>
      <Line label="Ông/Bà" value={values?.landlordName} fallback="Chủ nhà trọ" />
      <Line label="CCCD" value={values?.landlordIdNumber} fallback="Chưa cập nhật" />
      <Line label="Điện thoại" value={values?.landlordPhone} fallback="Chưa cập nhật" />
    </div>
    <Alert
      className="mt-3"
      type="info"
      showIcon
      title="Để trống để dùng giá trị mặc định"
      description={
        <span className="text-xs">
          Nếu một ô để trống, hợp đồng sẽ dùng giá trị trong file cấu hình
          máy chủ (<code>VITE_LANDLORD_*</code>) nếu có.
        </span>
      }
    />
  </Card>
);
