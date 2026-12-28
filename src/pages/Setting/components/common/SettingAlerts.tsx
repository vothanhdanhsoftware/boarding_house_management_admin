import React from "react";
import { Alert, Button } from "antd";

interface LoadErrorAlertProps {
  title: string;
  loading?: boolean;
  onRetry: () => void;
}

export const LoadErrorAlert: React.FC<LoadErrorAlertProps> = ({
  title,
  loading,
  onRetry,
}) => (
  <Alert
    type="error"
    showIcon
    title={title}
    description="Có thể tài khoản của bạn chưa có quyền xem cài đặt hoặc máy chủ đang gặp sự cố."
    action={
      <Button size="small" loading={loading} onClick={onRetry}>
        Thử lại
      </Button>
    }
  />
);

export const NeedBoardingHouseAlert: React.FC = () => (
  <Alert
    type="warning"
    showIcon
    title="Chưa khởi tạo hồ sơ nhà trọ"
    description='Hãy điền tên và địa chỉ ở tab "Nhà trọ" rồi lưu trước khi cấu hình mục này.'
  />
);
