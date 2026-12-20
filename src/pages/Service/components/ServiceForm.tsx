import { useEffect } from "react";
import { Button, Col, Form, Input, InputNumber, Row, Select } from "antd";
import {
  CloseOutlined,
  DollarOutlined,
  ReloadOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import type {
  CreateServiceRequest,
  ServiceType,
  ServiceUnit,
} from "../../../types/service";
import {
  createZodFieldRule,
  serviceSchema,
  validateZodForm,
} from "../../../validations";
import {
  SERVICE_TYPE_OPTIONS,
  SERVICE_TYPE_UNIT_MAP,
  SERVICE_UNIT_OPTIONS,
} from "../constants";

interface ServiceFormProps {
  initialValues?: Partial<CreateServiceRequest> | null;
  onSubmit: (values: CreateServiceRequest) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const ServiceForm = ({
  initialValues,
  onSubmit,
  onCancel,
  loading,
}: ServiceFormProps) => {
  const [form] = Form.useForm<CreateServiceRequest>();
  const selectedType = Form.useWatch("type", form) as ServiceType | undefined;

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const allowedUnits = selectedType
    ? SERVICE_TYPE_UNIT_MAP[selectedType]
    : undefined;
  const unitOptions = allowedUnits
    ? SERVICE_UNIT_OPTIONS.filter((opt) =>
        allowedUnits.includes(opt.value as ServiceUnit),
      )
    : SERVICE_UNIT_OPTIONS;

  const handleTypeChange = (newType: ServiceType) => {
    const allowed = SERVICE_TYPE_UNIT_MAP[newType];
    const currentUnit = form.getFieldValue("unit") as ServiceUnit | undefined;

    if (allowed.length === 1) {
      form.setFieldValue("unit", allowed[0]);
    } else if (currentUnit && !allowed.includes(currentUnit)) {
      form.setFieldValue("unit", undefined);
    }
  };

  const handleFinish = (values: CreateServiceRequest) => {
    const validated = validateZodForm(serviceSchema, values, form);
    if (!validated) return;
    onSubmit(validated as CreateServiceRequest);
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
            name="name"
            label="Tên dịch vụ"
            required
            rules={[createZodFieldRule(serviceSchema, "name")]}
          >
            <Input placeholder="Nhập tên dịch vụ" />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="type"
            label="Loại dịch vụ"
            required
            rules={[createZodFieldRule(serviceSchema, "type")]}
          >
            <Select
              placeholder="Chọn loại dịch vụ"
              options={SERVICE_TYPE_OPTIONS}
              onChange={handleTypeChange}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="unit"
            label="Đơn vị tính"
            required
            rules={[createZodFieldRule(serviceSchema, "unit")]}
          >
            <Select placeholder="Chọn đơn vị tính" options={unitOptions} />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="unitPrice"
            label="Đơn giá (VND)"
            required
            rules={[createZodFieldRule(serviceSchema, "unitPrice")]}
          >
            <InputNumber
              min={0}
              step={1000}
              formatter={(value) =>
                value !== undefined && value !== null
                  ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  : ""
              }
              parser={(value) => Number(value?.replace(/,/g, ""))}
              prefix={<DollarOutlined />}
              placeholder="Nhập đơn giá"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="description"
            label="Mô tả"
            rules={[createZodFieldRule(serviceSchema, "description")]}
          >
            <Input.TextArea rows={3} placeholder="Nhập mô tả dịch vụ" />
          </Form.Item>
        </Col>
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
