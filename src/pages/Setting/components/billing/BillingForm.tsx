import React from "react";
import { AutoComplete, Col, Form, Input, InputNumber, Row } from "antd";
import type { FormInstance } from "antd";
import type { BillingFormValues } from "../../../../types/setting";
import { BANK_OPTIONS } from "../../constants";
import { SectionTitle } from "../common";

interface BillingFormProps {
  form: FormInstance<BillingFormValues>;
  disabled?: boolean;
  onValuesChange: () => void;
  onFinish: (values: BillingFormValues) => void;
}

export const BillingForm: React.FC<BillingFormProps> = ({
  form,
  disabled,
  onValuesChange,
  onFinish,
}) => (
  <Form<BillingFormValues>
    form={form}
    layout="vertical"
    disabled={disabled}
    requiredMark="optional"
    onValuesChange={onValuesChange}
    onFinish={onFinish}
  >
    <SectionTitle
      title="Hạn thanh toán hóa đơn"
      hint="Áp dụng cho các hóa đơn tạo mới, không ảnh hưởng hóa đơn đã phát hành"
    />
    <Row gutter={16}>
      <Col xs={24} md={12}>
        <Form.Item
          name="invoiceDueDay"
          label="Ngày hạn thanh toán hằng tháng"
          extra="Hóa đơn tháng N có hạn vào ngày này của tháng N+1. Để trống = ngày 22."
          rules={[{ type: "integer", min: 1, max: 28, message: "Từ ngày 1 đến 28" }]}
        >
          <InputNumber
            className="!w-full"
            min={1}
            max={28}
            precision={0}
            placeholder="22"
            prefix="Ngày"
          />
        </Form.Item>
      </Col>
    </Row>

    <SectionTitle
      title="Tài khoản nhận tiền (VietQR)"
      hint="Dùng để tạo mã QR thanh toán cho khách thuê. Để trống để dùng cấu hình mặc định của máy chủ"
    />
    <Row gutter={16}>
      <Col xs={24} md={10}>
        <Form.Item
          name="bankCode"
          label="Ngân hàng"
          normalize={(value?: string) => value?.toUpperCase()}
          rules={[{ pattern: /^[A-Za-z0-9]{2,20}$/, message: "Mã ngân hàng không hợp lệ" }]}
        >
          <AutoComplete
            allowClear
            options={BANK_OPTIONS}
            placeholder="Chọn hoặc nhập mã, ví dụ ACB"
            filterOption={(input, option) =>
              (option?.label as string).toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={14}>
        <Form.Item
          name="bankAccountNo"
          label="Số tài khoản"
          rules={[
            { pattern: /^[A-Za-z0-9]{1,19}$/, message: "Chỉ gồm chữ và số, tối đa 19 ký tự" },
          ]}
        >
          <Input placeholder="Số tài khoản nhận tiền" maxLength={19} allowClear />
        </Form.Item>
      </Col>
    </Row>
    <Form.Item
      name="bankAccountName"
      label="Tên chủ tài khoản"
      className="!mb-0"
      normalize={(value?: string) => value?.toUpperCase()}
      rules={[{ max: 100, message: "Tối đa 100 ký tự" }]}
    >
      <Input placeholder="NGUYEN VAN A" allowClear />
    </Form.Item>
  </Form>
);
