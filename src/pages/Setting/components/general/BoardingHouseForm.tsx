import React from "react";
import { Col, Form, Input, InputNumber, Row } from "antd";
import type { FormInstance } from "antd";
import type { BoardingHouseFormValues } from "../../../../types/boardingHouse";
import { SectionTitle } from "../common";
import { AvatarUploadField } from "./AvatarUploadField";

interface BoardingHouseFormProps {
  form: FormInstance<BoardingHouseFormValues>;
  disabled?: boolean;
  onValuesChange: () => void;
  onFinish: (values: BoardingHouseFormValues) => void;
}

export const BoardingHouseForm: React.FC<BoardingHouseFormProps> = ({
  form,
  disabled,
  onValuesChange,
  onFinish,
}) => {
  return (
      <Form<BoardingHouseFormValues>
        form={form}
        layout="vertical"
        disabled={disabled}
        requiredMark="optional"
        onValuesChange={onValuesChange}
        onFinish={onFinish}
      >
        <SectionTitle
          title="Hồ sơ cơ bản"
          hint="Tên và ảnh đại diện hiển thị trong hệ thống"
        />
        <Form.Item name="avatarUrl" label="Ảnh đại diện nhà trọ">
          <AvatarUploadField disabled={disabled} />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Form.Item
              name="name"
              label="Tên nhà trọ"
              rules={[
                { required: true, whitespace: true, message: "Vui lòng nhập tên nhà trọ" },
                { max: 120, message: "Tên tối đa 120 ký tự" },
              ]}
            >
              <Input placeholder="Ví dụ: Nhà trọ A Riềng" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              name="totalFloors"
              label="Tổng số tầng"
              rules={[{ type: "integer", min: 1, max: 100, message: "Từ 1 đến 100 tầng" }]}
            >
              <InputNumber
                className="!w-full"
                min={1}
                max={100}
                precision={0}
                placeholder="Ví dụ: 4"
                suffix="tầng"
              />
            </Form.Item>
          </Col>
        </Row>

        <SectionTitle
          title="Địa chỉ"
          hint="Dùng để hiển thị trên hợp đồng và hóa đơn"
        />
        <Form.Item
          name="address"
          label="Địa chỉ chi tiết"
          rules={[
            { required: true, whitespace: true, message: "Vui lòng nhập địa chỉ" },
            { max: 255, message: "Địa chỉ tối đa 255 ký tự" },
          ]}
        >
          <Input placeholder="Số nhà, tên đường..." allowClear />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="ward" label="Phường / Xã">
              <Input placeholder="Phường / Xã" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="district" label="Quận / Huyện">
              <Input placeholder="Quận / Huyện" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="province" label="Tỉnh / Thành phố">
              <Input placeholder="Tỉnh / Thành phố" allowClear />
            </Form.Item>
          </Col>
        </Row>

        <SectionTitle title="Giới thiệu" />
        <Form.Item
          name="description"
          label="Mô tả"
          className="!mb-0"
          rules={[{ max: 500, message: "Mô tả tối đa 500 ký tự" }]}
        >
          <Input.TextArea
            rows={4}
            maxLength={500}
            showCount
            placeholder="Giới thiệu ngắn về nhà trọ, tiện ích, quy định chung..."
          />
        </Form.Item>
      </Form>
  );
};
