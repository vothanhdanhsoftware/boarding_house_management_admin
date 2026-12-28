import React from "react";
import { Col, Form, Input, Row } from "antd";
import type { FormInstance } from "antd";
import type { LandlordFormValues } from "../../../../types/setting";
import { SectionTitle } from "../common";

interface LandlordFormProps {
  form: FormInstance<LandlordFormValues>;
  disabled?: boolean;
  onValuesChange: () => void;
  onFinish: (values: LandlordFormValues) => void;
}

export const LandlordForm: React.FC<LandlordFormProps> = ({
  form,
  disabled,
  onValuesChange,
  onFinish,
}) => (
  <Form<LandlordFormValues>
    form={form}
    layout="vertical"
    disabled={disabled}
    requiredMark="optional"
    onValuesChange={onValuesChange}
    onFinish={onFinish}
  >
    <SectionTitle
      title="Bên cho thuê (Bên A)"
      hint="Thông tin này được in trên mọi hợp đồng thuê phòng"
    />
    <Form.Item
      name="landlordName"
      label="Họ và tên chủ trọ"
      rules={[{ max: 120, message: "Tối đa 120 ký tự" }]}
    >
      <Input placeholder="Ví dụ: Nguyễn Văn A" allowClear />
    </Form.Item>
    <Row gutter={16}>
      <Col xs={24} md={12}>
        <Form.Item
          name="landlordIdNumber"
          label="Số CCCD / CMND"
          rules={[
            { pattern: /^(\d{9}|\d{12})$/, message: "CCCD gồm 12 số (hoặc CMND 9 số)" },
          ]}
        >
          <Input placeholder="12 chữ số" inputMode="numeric" maxLength={12} allowClear />
        </Form.Item>
      </Col>
      <Col xs={24} md={12}>
        <Form.Item
          name="landlordPhone"
          label="Số điện thoại"
          rules={[{ pattern: /^0\d{9,10}$/, message: "Số điện thoại không hợp lệ" }]}
        >
          <Input placeholder="Ví dụ: 0901234567" inputMode="tel" maxLength={11} allowClear />
        </Form.Item>
      </Col>
    </Row>
  </Form>
);
