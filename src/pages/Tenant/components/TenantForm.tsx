import {
  Col,
  Form,
  Input,
  Row,
  Select,
  DatePicker,
  Upload,
  message,
  Divider,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  SolutionOutlined,
  HomeOutlined,
  IdcardOutlined,
  PictureOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { createStyles } from "antd-style";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import type { UploadFile } from "antd";
import { uploadApi } from "../../../api/upload.api";

const useStyles = createStyles(() => ({
  formItem: {
    marginBottom: "20px",
    ".ant-form-item-label > label": {
      fontSize: "14px",
      fontWeight: 600,
      color: "#333",
    },
  },
  input: {
    borderRadius: "10px",
    padding: "10px 14px",
    fontSize: "14px",
    border: "1px solid #E5E7EB",
    "&:hover, &:focus": {
      borderColor: "#137fdeff",
    },
  },
  select: {
    ".ant-select-selector": {
      borderRadius: "10px !important",
      height: "42px !important",
      padding: "6px 14px !important",
      border: "1px solid #E5E7EB !important",
      display: "flex",
      alignItems: "center",
    },
    "&:hover, &.ant-select-focused": {
      ".ant-select-selector": {
        borderColor: "#137fdeff !important",
      },
    },
  },
  uploadTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#333",
    marginBottom: "8px",
    display: "block",
  },
}));

import type { FormInstance } from "antd";
import type { Tenant } from "../../../types/tenant";

interface TenantFormProps {
  form: FormInstance;
  mode: "create" | "edit";
  initialValues?: Tenant | null;
}

const getFullUrl = (url: string) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
  const baseUrl = apiUrl.replace("/api/v1", "");
  return `${baseUrl}${url}`;
};

export const TenantForm = ({ form, mode, initialValues }: TenantFormProps) => {
  const { styles } = useStyles();
  const [avatarList, setAvatarList] = useState<UploadFile[]>(() => {
    if (initialValues?.avatarUrl) {
      return [
        {
          uid: "-1",
          name: "avatar.png",
          status: "done" as const,
          url: getFullUrl(initialValues.avatarUrl),
          response: { url: initialValues.avatarUrl },
        },
      ];
    }
    return [];
  });

  const [idCardList, setIdCardList] = useState<UploadFile[]>(() => {
    if (initialValues?.tenantImages) {
      return initialValues.tenantImages.map((img, index) => ({
        uid: `${img.id || index}`,
        name: `id_card_${index}.png`,
        status: "done" as const,
        url: getFullUrl(img.url),
        response: { url: img.url },
      }));
    }
    return [];
  });

  useEffect(() => {
    if (initialValues) {
      const formattedValues = {
        ...initialValues,
        username: initialValues.user?.username,
        dateOfBirth: initialValues.dateOfBirth
          ? dayjs(initialValues.dateOfBirth)
          : null,
        avatarUrl: avatarList,
        idCardImages: idCardList,
      };
      form.setFieldsValue(formattedValues);
    }
  }, [initialValues, form, avatarList, idCardList]);

  const handleUpload = async (file: File) => {
    try {
      const res = await uploadApi.uploadSingle(file);
      return res.url;
    } catch (error) {
      console.error("Upload error:", error);
      message.error("Tải ảnh thất bại");
      return null;
    }
  };

  return (
    <Form layout="vertical" form={form}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="fullName"
            label="Họ và tên"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="Nguyễn Văn A"
              className={styles.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập tên đăng nhập" }]}
          >
            <Input
              prefix={<SolutionOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="nguyenvana"
              className={styles.input}
              disabled={mode === "edit"}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="email"
            label="Địa chỉ Email"
            className={styles.formItem}
            rules={[
              { required: true, message: "Vui lòng nhập địa chỉ email" },
              { type: "email", message: "Email không đúng định dạng" },
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="example@mail.com"
              className={styles.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            className={styles.formItem}
            rules={[
              { required: true, message: "Vui lòng nhập số điện thoại" },
              {
                pattern: /^(0[3|5|7|8|9])+([0-9]{8})$/,
                message: "Số điện thoại không đúng định dạng",
              },
            ]}
          >
            <Input
              prefix={<PhoneOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="0xxx xxx xxx"
              className={styles.input}
              maxLength={10}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="idNumber"
            label="Số CMND/CCCD"
            className={styles.formItem}
            rules={[{ required: true, message: "Vui lòng nhập số CMND/CCCD" }]}
          >
            <Input
              prefix={<IdcardOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="Nhập số CMND/CCCD"
              className={styles.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="dateOfBirth"
            label="Ngày sinh"
            className={styles.formItem}
          >
            <DatePicker
              style={{ width: "100%" }}
              className={styles.input}
              placeholder="Chọn ngày sinh"
              format="DD/MM/YYYY"
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name="gender"
            label="Giới tính"
            className={styles.formItem}
          >
            <Select
              placeholder="Chọn giới tính"
              className={styles.select}
              options={[
                { value: "MALE", label: "Nam" },
                { value: "FEMALE", label: "Nữ" },
                { value: "OTHER", label: "Khác" },
              ]}
            />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="address"
            label="Địa chỉ thường trú"
            className={styles.formItem}
          >
            <Input
              prefix={<HomeOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="Nhập địa chỉ"
              className={styles.input}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="note" label="Ghi chú" className={styles.formItem}>
            <Input.TextArea
              placeholder="Nhập ghi chú (nếu có)"
              className={styles.input}
              rows={3}
            />
          </Form.Item>
        </Col>

        <Divider />

        <Col span={12}>
          <span className={styles.uploadTitle}>Hình ảnh đại diện</span>
          <Form.Item
            name="avatarUrl"
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          >
            <Upload
              listType="picture-card"
              fileList={avatarList}
              customRequest={async ({ file, onSuccess, onError }) => {
                const url = await handleUpload(file as File);

                if (url) {
                  onSuccess?.({ url });
                } else {
                  onError?.(new Error("Upload failed"));
                }
              }}
              onChange={({ fileList }) => setAvatarList(fileList)}
              onRemove={() => setAvatarList([])}
              maxCount={1}
            >
              {avatarList.length < 1 && (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Col>

        <Col span={12}>
          <span className={styles.uploadTitle}>
            Hình ảnh CCCD (Mặt trước/sau)
          </span>
          <Form.Item
            name="idCardImages"
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          >
            <Upload
              listType="picture-card"
              fileList={idCardList}
              customRequest={async ({ file, onSuccess, onError }) => {
                const url = await handleUpload(file as File);
                if (url) {
                  onSuccess?.({ url });
                } else {
                  onError?.(new Error("Upload failed"));
                }
              }}
              onChange={({ fileList }) => setIdCardList(fileList)}
              maxCount={2}
            >
              {idCardList.length < 2 && (
                <div>
                  <PictureOutlined />
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};
