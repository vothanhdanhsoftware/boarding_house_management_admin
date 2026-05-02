import { Button, Col, Form, Input, InputNumber, Row, Select } from "antd";
import {
  HomeOutlined,
  NumberOutlined,
  AppstoreOutlined,
  ExpandOutlined,
  TeamOutlined,
  DollarOutlined,
  SafetyOutlined,
  BuildOutlined,
  ReloadOutlined,
  SaveOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import type { RoomFormValues, RoomImage } from "../../../types/room";
import { useEffect } from "react";
import { createStyles } from "antd-style";
import { ImageUpload } from "../../../components/Upload/ImageUpload";
import { roomApi } from "../../../api/room.api";

const useStyles = createStyles(({ token, css }) => ({
  container: css`
    padding: 12px 0;
  `,
  formItem: css`
    margin-bottom: 20px;
    .ant-form-item-label > label {
      font-weight: 600;
      color: ${token.colorTextSecondary};
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  `,
  input: css`
    border-radius: 12px;
    padding: 8px 12px;
    border: 1px solid ${token.colorBorderSecondary};
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover,
    &:focus {
      border-color: ${token.colorPrimary};
      box-shadow: 0 0 0 4px ${token.colorPrimaryBg};
    }
  `,
  select: css`
    .ant-select-selector {
      border-radius: 12px !important;
      height: 42px !important;
      padding: 5px 12px !important;
      border: 1px solid ${token.colorBorderSecondary} !important;
    }
  `,
  numberInput: css`
    width: 100%;
    border-radius: 12px;
    .ant-input-number-input-wrapper {
      height: 40px;
    }
  `,
  footer: css`
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid ${token.colorBorderSecondary};
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  `,
  saveBtn: css`
    height: 46px;
    padding: 0 32px;
    border-radius: 14px;
    font-weight: 600;
    box-shadow: 0 4px 12px ${token.colorPrimaryBg};
    display: flex;
    align-items: center;
    gap: 8px;
  `,
  resetBtn: css`
    height: 46px;
    padding: 0 24px;
    border-radius: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${token.colorTextSecondary};
  `,
  cancelBtn: css`
    height: 46px;
    padding: 0 24px;
    border-radius: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${token.colorTextSecondary};
    border-color: ${token.colorBorderSecondary};
  `,
}));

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
  const { styles } = useStyles();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  return (
    <Form
      layout="vertical"
      form={form}
      onFinish={onSubmit}
      initialValues={initialValues}
      className={styles.container}
      validateTrigger={["onBlur", "onSubmit"]}
    >
      <Row gutter={[20, 0]}>
        <Col span={24}>
          <Form.Item
            name="boardingHouseId"
            label="Nhà trọ"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng chọn nhà trọ" }]}
          >
            <Select
              placeholder="Chọn nhà trọ"
              className={styles.select}
              suffixIcon={<BuildOutlined />}
            >
              <Select.Option value={1}>Nhà trọ A Riềng 1</Select.Option>
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="roomCode"
            label="Mã phòng"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập mã phòng" }]}
          >
            <Input
              prefix={<NumberOutlined className="text-slate-400" />}
              placeholder="Nhập mã phòng"
              className={styles.input}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="name"
            label="Tên phòng"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập tên phòng" }]}
          >
            <Input
              prefix={<HomeOutlined className="text-slate-400" />}
              placeholder="Nhập tên phòng"
              className={styles.input}
            />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="floor"
            label="Tầng"
            className={styles.formItem}
            rules={[
              { required: true, message: "Vui lòng nhập tầng" },
              {
                pattern: /^[1-9]\d*$/,
                message: "Tầng phải là số nguyên dương",
              },
            ]}
          >
            <InputNumber
              min={1}
              prefix={<AppstoreOutlined className="text-slate-400" />}
              placeholder="Nhập tầng"
              className={styles.numberInput}
            />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="area"
            label="Diện tích (m²)"
            className={styles.formItem}
            rules={[
              { required: true, message: "Vui lòng nhập diện tích" },
              {
                pattern: /^[1-9]\d*$/,
                message: "Diện tích phải là số nguyên dương",
              },
            ]}
          >
            <InputNumber
              min={1}
              prefix={<ExpandOutlined className="text-slate-400" />}
              placeholder="Nhập diện tích"
              className={styles.numberInput}
            />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item
            name="capacity"
            label="Sức chứa"
            className={styles.formItem}
            rules={[
              { required: true, message: "Vui lòng nhập sức chứa" },
              {
                pattern: /^[1-9]\d*$/,
                message: "Sức chứa phải là số nguyên dương",
              },
            ]}
          >
            <InputNumber
              min={1}
              prefix={<TeamOutlined className="text-slate-400" />}
              placeholder="Nhập sức chứa"
              className={styles.numberInput}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="price"
            label="Giá thuê (VND)"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập giá thuê" }]}
          >
            <InputNumber
              step={100000}
              formatter={(value) =>
                value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
              }
              parser={(value) => Number(value?.replace(/,/g, ""))}
              prefix={<DollarOutlined className="text-emerald-500" />}
              placeholder="Nhập giá thuê"
              className={styles.numberInput}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="deposit"
            label="Tiền cọc (VND)"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập tiền cọc" }]}
          >
            <InputNumber
              step={100000}
              formatter={(value) =>
                value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
              }
              parser={(value) => Number(value?.replace(/,/g, ""))}
              prefix={<SafetyOutlined className="text-orange-500" />}
              placeholder="Nhập tiền cọc"
              className={styles.numberInput}
            />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="description"
            label="Mô tả & Ghi chú"
            className={styles.formItem}
          >
            <Input.TextArea
              rows={3}
              placeholder="Nhập thêm thông tin về phòng (nội thất, hướng cửa...)"
              className={styles.input}
              style={{ paddingLeft: 12 }}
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

      <div className={styles.footer}>
        <Button
          onClick={() => form.resetFields()}
          className={styles.resetBtn}
          icon={<ReloadOutlined />}
        >
          Làm mới
        </Button>
        <Button
          type="default"
          onClick={onCancel}
          className={styles.cancelBtn}
          icon={<CloseOutlined />}
        >
          Hủy bỏ
        </Button>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          className={styles.saveBtn}
          icon={<SaveOutlined />}
        >
          Lưu thông tin
        </Button>
      </div>
    </Form>
  );
};
