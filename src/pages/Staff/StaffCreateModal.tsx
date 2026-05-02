import { Button, Col, Form, Input, message, Modal, Row, Select } from "antd";
import {
  UserAddOutlined,
  CloseOutlined,
  MailOutlined,
  UserOutlined,
  PhoneOutlined,
  SolutionOutlined,
} from "@ant-design/icons";
import { useImperativeHandle, useState, forwardRef } from "react";
import { staffApi } from "../../api/staff.api";
import { createStyles } from "antd-style";
import { StaffPositionLabel } from "../../types/staff";
import { handleRequestError } from "../../utils/handleRequestError";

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
      padding: "32px 24px",
    },
    ".ant-modal-footer": {
      padding: "0 24px 32px",
      margin: 0,
      borderTop: "none",
      display: "flex",
      justifyContent: "center",
      gap: "16px",
    },
  },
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
      borderColor: "#C69A73",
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
        borderColor: "#C69A73 !important",
      },
    },
  },
  cancelBtn: {
    height: "44px",
    borderRadius: "10px",
    padding: "0 24px",
    fontSize: "15px",
    fontWeight: 500,
    color: "#666",
    border: "1px solid #E5E7EB",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    "&:hover": {
      color: "#C69A73 !important",
      borderColor: "#C69A73 !important",
    },
  },
  submitBtn: {
    height: "44px",
    borderRadius: "10px",
    padding: "0 24px",
    fontSize: "15px",
    fontWeight: 500,
    background: "#C69A73",
    borderColor: "#C69A73",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    "&:hover": {
      background: "#b38a65 !important",
      borderColor: "#b38a65 !important",
    },
  },
  infoAlert: {
    background: "#FFFBE6",
    border: "1px solid #FFE58F",
    borderRadius: "12px",
    padding: "12px 16px",
    marginBottom: "24px",
    color: "#856404",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "14px",
  },
}));

export interface StaffCreateModalRef {
  handleOpen: () => void;
}

interface StaffCreateModalProps {
  onSuccess: () => void;
}

export const StaffCreateModal = forwardRef<
  StaffCreateModalRef,
  StaffCreateModalProps
>(({ onSuccess }, ref) => {
  const { styles } = useStyles();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  useImperativeHandle(ref, () => ({
    handleOpen: () => {
      form.resetFields();
      setVisible(true);
    },
  }));

  const handleClose = () => {
    setVisible(false);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await staffApi.createStaff(values);
      message.success("Tạo nhân viên mới thành công");
      handleClose();
      onSuccess();
    } catch (error) {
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
          <UserAddOutlined />
          <span>Thêm nhân viên mới vào hệ thống</span>
        </>
      }
      className={styles.modal}
      width={650}
      centered
      footer={[
        <Button key="cancel" onClick={handleClose} className={styles.cancelBtn}>
          <CloseOutlined /> Hủy & Đóng
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
          className={styles.submitBtn}
        >
          <UserAddOutlined /> Tạo nhân viên
        </Button>,
      ]}
    >
      <Form layout="vertical" form={form}>
        <div className={styles.infoAlert}>
          <div
            style={{
              background: "#fff",
              borderRadius: "50%",
              padding: "4px",
              display: "flex",
            }}
          >
            <UserOutlined style={{ fontSize: "14px", color: "#FAAD14" }} />
          </div>
          <span>
            Tài khoản nhân viên sẽ dùng để đăng nhập vào hệ thống quản lý.
          </span>
        </div>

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
              rules={[
                { required: true, message: "Vui lòng nhập tên đăng nhập" },
              ]}
            >
              <Input
                prefix={<SolutionOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="nguyenvana"
                className={styles.input}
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
                {
                  pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message:
                    "Email không được chứa dấu hoặc ký tự đặc biệt không hợp lệ",
                },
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
              name="position"
              label="Chức vụ"
              className={styles.formItem}
              rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}
            >
              <Select
                placeholder="Chọn chức vụ"
                className={styles.select}
                options={Object.entries(StaffPositionLabel).map(
                  ([value, label]) => ({
                    value,
                    label,
                  }),
                )}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
});
