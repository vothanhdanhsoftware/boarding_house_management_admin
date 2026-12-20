import { useEffect } from "react";
import { Button, Col, Form, Input, InputNumber, Row, Select } from "antd";
import {
  AppstoreOutlined,
  BuildOutlined,
  CloseOutlined,
  DollarOutlined,
  ExpandOutlined,
  HomeOutlined,
  NumberOutlined,
  ReloadOutlined,
  SafetyOutlined,
  SaveOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import type { RoomFormValues, RoomImage } from "../../../types/room";
import { ImageUpload } from "../../../components/Upload/ImageUpload";
import { roomApi } from "../../../api/room.api";
import {
  createZodFieldRule,
  roomSchema,
  validateZodForm,
} from "../../../validations";

interface RoomFormProps {
  initialValues?:
    | (Partial<RoomFormValues> & { id?: number; images?: RoomImage[] })
    | null;
  onSubmit: (values: RoomFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
  onRefresh?: () => void;
}

export const RoomForm = ({
  initialValues,
  onSubmit,
  onCancel,
  loading,
  onRefresh,
}: RoomFormProps) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleFinish = (values: RoomFormValues) => {
    const validated = validateZodForm(roomSchema, values, form);
    if (!validated) return;
    onSubmit(validated as RoomFormValues);
  };

  return (
    <Form
      layout="vertical"
      form={form}
      onFinish={handleFinish}
      initialValues={initialValues ?? undefined}
      validateTrigger={["onBlur", "onSubmit"]}
    >
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="boardingHouseId"
            label="Nhà trọ"
            required
            rules={[createZodFieldRule(roomSchema, "boardingHouseId")]}
          >
            <Select placeholder="Chọn nhà trọ" suffixIcon={<BuildOutlined />}>
              <Select.Option value={1}>Nhà trọ A Riềng 1</Select.Option>
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="roomCode"
            label="Mã phòng"
            required
            rules={[createZodFieldRule(roomSchema, "roomCode")]}
          >
            <Input prefix={<NumberOutlined />} placeholder="Nhập mã phòng" />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="name"
            label="Tên phòng"
            required
            rules={[createZodFieldRule(roomSchema, "name")]}
          >
            <Input prefix={<HomeOutlined />} placeholder="Nhập tên phòng" />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="floor"
            label="Tầng"
            required
            rules={[createZodFieldRule(roomSchema, "floor")]}
          >
            <InputNumber
              min={1}
              prefix={<AppstoreOutlined />}
              placeholder="Nhập tầng"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="area"
            label="Diện tích (m²)"
            required
            rules={[createZodFieldRule(roomSchema, "area")]}
          >
            <InputNumber
              min={1}
              prefix={<ExpandOutlined />}
              placeholder="Nhập diện tích"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="capacity"
            label="Sức chứa"
            required
            rules={[createZodFieldRule(roomSchema, "capacity")]}
          >
            <InputNumber
              min={1}
              prefix={<TeamOutlined />}
              placeholder="Nhập sức chứa"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="price"
            label="Giá thuê (VND)"
            required
            rules={[createZodFieldRule(roomSchema, "price")]}
          >
            <InputNumber
              step={100000}
              formatter={(value) =>
                value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
              }
              parser={(value) => Number(value?.replace(/,/g, ""))}
              prefix={<DollarOutlined />}
              placeholder="Nhập giá thuê"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="deposit"
            label="Tiền cọc (VND)"
            required
            rules={[createZodFieldRule(roomSchema, "deposit")]}
          >
            <InputNumber
              step={100000}
              formatter={(value) =>
                value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
              }
              parser={(value) => Number(value?.replace(/,/g, ""))}
              prefix={<SafetyOutlined />}
              placeholder="Nhập tiền cọc"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="description"
            label="Mô tả & Ghi chú"
            rules={[createZodFieldRule(roomSchema, "description")]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Nhập thêm thông tin về phòng (nội thất, hướng cửa...)"
            />
          </Form.Item>
        </Col>

        {initialValues?.id && (
          <Col span={24}>
            <ImageUpload
              title="Hình ảnh phòng"
              images={initialValues.images}
              editable={true}
              onUpload={async (files) => {
                await roomApi.uploadRoomImages(initialValues.id!, files);
              }}
              onRefresh={onRefresh}
            />
          </Col>
        )}
      </Row>

      <div
        style={{
          marginTop: 16,
          paddingTop: 16,
          borderTop: "1px solid #f0f0f0",
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
        }}
      >
        <Button onClick={() => form.resetFields()} icon={<ReloadOutlined />}>
          Làm mới
        </Button>
        <Button type="default" onClick={onCancel} icon={<CloseOutlined />}>
          Hủy bỏ
        </Button>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          icon={<SaveOutlined />}
        >
          Lưu thông tin
        </Button>
      </div>
    </Form>
  );
};
