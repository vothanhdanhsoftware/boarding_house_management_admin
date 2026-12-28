import React from "react";
import { Card, Typography } from "antd";
import { BankOutlined } from "@ant-design/icons";
import type { BillingFormValues } from "../../../../types/setting";

const { Text } = Typography;

interface BankAccountPreviewProps {
  values?: BillingFormValues;
}

const maskNumber = (value?: string) =>
  value ? value.replace(/(.{4})/g, "$1 ").trim() : "•••• •••• ••••";

export const BankAccountPreview: React.FC<BankAccountPreviewProps> = ({
  values,
}) => (
  <Card title="Tài khoản nhận tiền">
    <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-600 p-4 text-white shadow-sm">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-300">
        <BankOutlined />
        {values?.bankCode || "Ngân hàng"}
      </div>
      <div className="mt-5 font-mono text-lg tracking-widest">
        {maskNumber(values?.bankAccountNo)}
      </div>
      <div className="mt-3 truncate text-sm font-medium uppercase">
        {values?.bankAccountName || "Tên chủ tài khoản"}
      </div>
    </div>
    <Text type="secondary" className="mt-3 block text-xs">
      Khách thuê quét mã VietQR trên hóa đơn sẽ chuyển tiền vào tài khoản này.
      Hóa đơn được tự động đối soát qua SePay.
    </Text>
  </Card>
);
