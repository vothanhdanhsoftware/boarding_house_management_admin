import React from "react";
import { Flex, Typography } from "antd";

const { Text } = Typography;

interface InfoRowProps {
  label: string;
  children: React.ReactNode;
}

export const InfoRow: React.FC<InfoRowProps> = ({ label, children }) => (
  <Flex align="center" justify="space-between" gap={12} className="py-2">
    <Text type="secondary" className="text-[13px]">
      {label}
    </Text>
    <div className="min-w-0 text-right text-[13px] font-medium text-slate-800">
      {children}
    </div>
  </Flex>
);
