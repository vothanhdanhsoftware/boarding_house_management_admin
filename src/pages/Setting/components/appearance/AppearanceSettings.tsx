import React from "react";
import { Button, Card, Col, Flex, Row, Slider, Switch, Typography, message } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import {
  DEFAULT_BORDER_RADIUS,
  DEFAULT_PRIMARY_COLOR,
  useAppearanceStore,
} from "../../../../stores/appearance.store";
import { SectionTitle } from "../common";
import { ColorPresetPicker } from "./ColorPresetPicker";
import { ThemePreview } from "./ThemePreview";

const { Text } = Typography;

const OptionRow: React.FC<{
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <Flex align="center" justify="space-between" gap={16} wrap className="py-3">
    <div className="min-w-0 max-w-sm">
      <div className="text-sm font-medium text-slate-800">{title}</div>
      <Text type="secondary" className="text-xs">
        {description}
      </Text>
    </div>
    {children}
  </Flex>
);

/**
 * Tùy chọn giao diện: áp dụng ngay và lưu cục bộ trên từng trình duyệt,
 * không cần bấm Lưu và không ảnh hưởng người dùng khác.
 */
export const AppearanceSettings: React.FC = () => {
  const { primaryColor, compact, borderRadius, setPrimaryColor, setCompact, setBorderRadius, reset } =
    useAppearanceStore();

  const isDefault =
    primaryColor.toLowerCase() === DEFAULT_PRIMARY_COLOR &&
    !compact &&
    borderRadius === DEFAULT_BORDER_RADIUS;

  const handleReset = () => {
    reset();
    message.success("Đã khôi phục giao diện mặc định");
  };

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xl={15}>
        <Card
          title={
            <div className="py-1">
              <div className="text-base font-semibold text-slate-800">Giao diện</div>
              <Text type="secondary" className="text-xs font-normal">
                Áp dụng ngay, chỉ lưu trên trình duyệt này
              </Text>
            </div>
          }
          extra={
            <Button icon={<ReloadOutlined />} disabled={isDefault} onClick={handleReset}>
              Mặc định
            </Button>
          }
        >
          <SectionTitle title="Màu chủ đạo" hint="Dùng cho nút, liên kết, menu đang chọn" />
          <ColorPresetPicker value={primaryColor} onChange={setPrimaryColor} />

          <div className="mt-5">
            <SectionTitle title="Hình dạng & mật độ" />
            <div className="divide-y divide-slate-100">
              <OptionRow
                title="Độ bo góc"
                description={`Hiện tại ${borderRadius}px. Giá trị lớn cho cảm giác mềm mại hơn`}
              >
                <Slider
                  className="!m-0 w-48 max-w-full"
                  min={0}
                  max={16}
                  value={borderRadius}
                  onChange={setBorderRadius}
                />
              </OptionRow>
              <OptionRow
                title="Giao diện gọn"
                description="Giảm khoảng cách để hiển thị nhiều dữ liệu hơn trên màn hình"
              >
                <Switch checked={compact} onChange={setCompact} />
              </OptionRow>
            </div>
          </div>
        </Card>
      </Col>
      <Col xs={24} xl={9}>
        <ThemePreview />
      </Col>
    </Row>
  );
};
