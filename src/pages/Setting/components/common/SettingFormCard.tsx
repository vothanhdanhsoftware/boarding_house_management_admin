import React from "react";
import { Button, Card, Flex, Space, Spin, Typography } from "antd";
import { ReloadOutlined, SaveOutlined } from "@ant-design/icons";

const { Text } = Typography;

interface SettingFormCardProps {
  title: string;
  description?: string;
  loading?: boolean;
  dirty: boolean;
  saving?: boolean;
  /** Có quyền chỉnh sửa hay không */
  canEdit: boolean;
  onSave: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

/**
 * Khung chuẩn cho mỗi tab cài đặt có form: tiêu đề, nội dung và thanh hành động Lưu / Hoàn tác.
 */
export const SettingFormCard: React.FC<SettingFormCardProps> = ({
  title,
  description,
  loading,
  dirty,
  saving,
  canEdit,
  onSave,
  onReset,
  children,
}) => (
  <Card
    title={
      <div className="py-1">
        <div className="text-base font-semibold text-slate-800">{title}</div>
        {description && (
          <Text type="secondary" className="text-xs font-normal">
            {description}
          </Text>
        )}
      </div>
    }
  >
    <Spin spinning={Boolean(loading)}>{children}</Spin>

    <Flex
      align="center"
      justify="space-between"
      wrap
      gap={12}
      className="mt-5 border-t border-slate-100 pt-4"
    >
      <Text type={dirty ? "warning" : "secondary"} className="text-xs">
        {dirty ? "Có thay đổi chưa được lưu" : "Mọi thay đổi đã được lưu"}
      </Text>
      <Space>
        <Button
          icon={<ReloadOutlined />}
          disabled={!dirty || saving}
          onClick={onReset}
        >
          Hoàn tác
        </Button>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          disabled={!dirty || !canEdit}
          loading={saving}
          onClick={onSave}
        >
          Lưu thay đổi
        </Button>
      </Space>
    </Flex>
  </Card>
);
