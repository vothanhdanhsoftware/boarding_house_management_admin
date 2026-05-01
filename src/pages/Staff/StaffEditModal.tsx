import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
} from "antd";
import type { FormInstance } from "antd";
import {
  EditOutlined,
  CloseOutlined,
  MailOutlined,
  UserOutlined,
  PhoneOutlined,
  SolutionOutlined,
  IdcardOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { useImperativeHandle, useState, forwardRef } from "react";
import { staffApi } from "../../api/staff.api";
import { createStyles } from "antd-style";
import { handleRequestError } from "../../utils/handleRequestError";
import {
  StaffPosition,
  StaffPositionLabel,
  type Staff,
} from "../../types/staff";
import dayjs from "dayjs";

const useStyles = createStyles(() => ({
  modal: {
    ".ant-modal-content": {
      padding: 0,
      borderRadius: "16px",
      overflow: "hidden",
    },
    ".ant-modal-header": {
      background: "#137fdeff",
      padding: "20px 24px",
      margin: 0,
    },
    ".ant-modal-title": {
      color: "#fff !important",
      fontSize: "20px",
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    ".ant-modal-close": {
      color: "#fff !important",
      top: "40px",
      right: "40px",
      "&:hover": {
        background: "rgba(255,255,255,0.1)",
      },
    },
    ".ant-modal-body": {
      padding: "24px",
    },
    ".ant-modal-footer": {
      padding: "0 24px 24px",
      margin: 0,
      borderTop: "none",
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
    },
  },
  formItem: {
    marginBottom: "16px",
    ".ant-form-item-label > label": {
      fontSize: "14px",
      fontWeight: 600,
      color: "#333",
    },
  },
  input: {
    borderRadius: "8px",
    padding: "8px 12px",
    fontSize: "14px",
    border: "1px solid #E5E7EB",
    "&:hover, &:focus": {
      borderColor: "#137fdeff",
    },
  },
  select: {
    ".ant-select-selector": {
      borderRadius: "8px !important",
      height: "40px !important",
      padding: "4px 12px !important",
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
  datePicker: {
    width: "100%",
    borderRadius: "8px",
    height: "40px",
    border: "1px solid #E5E7EB",
    "&:hover, &:focus": {
      borderColor: "#137fdeff",
    },
  },
  cancelBtn: {
    height: "40px",
    width: "200px",
    borderRadius: "8px",
    padding: "0 20px",
    fontSize: "14px",
    fontWeight: 500,
    color: "#666",
    border: "1px solid #E5E7EB",
    "&:hover": {
      color: "#137fdeff !important",
      borderColor: "#137fdeff !important",
    },
  },
  submitBtn: {
    height: "40px",
    width: "200px",
    borderRadius: "8px",
    padding: "0 20px",
    fontSize: "14px",
    fontWeight: 500,
    background: "#137fdeff",
    borderColor: "#137fdeff",
    "&:hover": {
      background: "#0e66b3 !important",
      borderColor: "#0e66b3 !important",
    },
  },
}));

export interface StaffEditModalRef {
  handleEdit: (staff: Staff) => void;
  setFields: (fields: Parameters<FormInstance["setFields"]>[0]) => void;
}

interface StaffEditModalProps {
  onSuccess: () => void;
}

export const StaffEditModal = forwardRef<
  StaffEditModalRef,
  StaffEditModalProps
>(({ onSuccess }, ref) => {
  const { styles } = useStyles();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);

  useImperativeHandle(ref, () => ({
    handleEdit: (staff: Staff) => {
      setCurrentId(staff.id);
      form.setFieldsValue({
        ...staff,
        username: staff.user?.username,
        email: staff.user?.email,
        dateOfBirth: staff.dateOfBirth ? dayjs(staff.dateOfBirth) : null,
        startDate: staff.startDate ? dayjs(staff.startDate) : null,
        endDate: staff.endDate ? dayjs(staff.endDate) : null,
      });
      setVisible(true);
    },
    setFields: (fields: Parameters<FormInstance["setFields"]>[0]) => {
      form.setFields(fields);
    },
  }));

  const handleClose = () => {
    setVisible(false);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (currentId) {
        await staffApi.updateStaff!(currentId, values);
        message.success("Cập nhật thông tin thành công");
        handleClose();
        onSuccess();
      }
    } catch (error: unknown) {
      console.error(error);
      handleRequestError(error, form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={visible}
      onCancel={handleClose}
      title={
        <>
          <EditOutlined />
          <span>Chỉnh sửa thông tin nhân viên</span>
        </>
      }
      className={styles.modal}
      width={800}
      centered
      footer={[
        <Button key="cancel" onClick={handleClose} className={styles.cancelBtn}>
          <CloseOutlined /> Hủy
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
          className={styles.submitBtn}
        >
          <EditOutlined /> Cập nhật
        </Button>,
      ]}
    >
      <Form layout="vertical" form={form}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="fullName"
              label="Họ và tên"
              className={styles.formItem}
            >
              <Input
                prefix={<UserOutlined style={{ color: "#bfbfbf" }} />}
                className={styles.input}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="username"
              label="Tên đăng nhập"
              className={styles.formItem}
            >
              <Input
                prefix={<SolutionOutlined style={{ color: "#bfbfbf" }} />}
                className={styles.input}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Địa chỉ Email"
              className={styles.formItem}
            >
              <Input
                prefix={<MailOutlined style={{ color: "#bfbfbf" }} />}
                className={styles.input}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="phone"
              label="Số điện thoại"
              className={styles.formItem}
            >
              <Input
                prefix={<PhoneOutlined style={{ color: "#bfbfbf" }} />}
                className={styles.input}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="idNumber"
              label="Số CCCD/CMND"
              className={styles.formItem}
            >
              <Input
                prefix={<IdcardOutlined style={{ color: "#bfbfbf" }} />}
                className={styles.input}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="gender"
              label="Giới tính"
              className={styles.formItem}
            >
              <Select
                placeholder="Chọn giới tính"
                className={styles.select}
                options={[
                  { value: "Nam", label: "Nam" },
                  { value: "Nữ", label: "Nữ" },
                  { value: "Khác", label: "Khác" },
                ]}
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
                className={styles.datePicker}
                format="DD/MM/YYYY"
                placeholder="Chọn ngày"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="position"
              label="Chức vụ"
              className={styles.formItem}
            >
              <Select
                placeholder="Chọn chức vụ"
                className={styles.select}
                style={{ width: "100%", height: "100%" }}
                options={Object.values(StaffPosition).map((position) => ({
                  value: position,
                  label: StaffPositionLabel[position],
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="startDate"
              label="Ngày bắt đầu làm"
              className={styles.formItem}
            >
              <DatePicker className={styles.datePicker} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="endDate"
              label="Ngày kết thúc"
              className={styles.formItem}
            >
              <DatePicker className={styles.datePicker} format="DD/MM/YYYY" />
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
                className={styles.input}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="note" label="Ghi chú" className={styles.formItem}>
              <Input.TextArea
                rows={2}
                className={styles.input}
                style={{ height: "auto" }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
});
