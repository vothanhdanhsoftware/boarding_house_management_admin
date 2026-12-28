import React from "react";
import { Typography } from "antd";

const { Text } = Typography;

interface SectionTitleProps {
  title: string;
  hint?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ title, hint }) => (
  <div className="mb-3 mt-1 border-b border-slate-100 pb-2">
    <div className="text-sm font-semibold text-slate-800">{title}</div>
    {hint && (
      <Text type="secondary" className="text-xs">
        {hint}
      </Text>
    )}
  </div>
);
