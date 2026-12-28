import React from "react";
import { Button, Card, Flex, Input, Progress, Switch, Tag, Typography } from "antd";

const { Text } = Typography;

// Mẫu các thành phần thường gặp để xem trước màu chủ đạo và độ bo góc
export const ThemePreview: React.FC = () => (
  <Card title="Xem trước">
    <Flex vertical gap={14}>
      <Flex gap={8} wrap>
        <Button type="primary">Lưu</Button>
        <Button>Hủy</Button>
        <Button type="dashed">Thêm mới</Button>
        <Button type="link">Xem chi tiết</Button>
      </Flex>
      <Input placeholder="Ô nhập liệu mẫu" />
      <Flex gap={8} wrap>
        <Tag color="success">Đã thanh toán</Tag>
        <Tag color="processing">Đang thuê</Tag>
        <Tag color="warning">Sắp hết hạn</Tag>
        <Tag color="error">Quá hạn</Tag>
      </Flex>
      <div>
        <Text type="secondary" className="text-xs">
          Tỷ lệ lấp đầy
        </Text>
        <Progress percent={72} />
      </div>
      <Flex align="center" gap={8}>
        <Switch defaultChecked size="small" />
        <Text className="text-[13px]">Nhận thông báo</Text>
      </Flex>
    </Flex>
  </Card>
);
