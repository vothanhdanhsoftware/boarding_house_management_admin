import { Button, Form, message, Modal } from "antd";
import { CloseOutlined, UserAddOutlined } from "@ant-design/icons";
import { StaffForm } from "./StaffForm";
import { useState } from "react";
import { staffApi } from "../../../api/staff.api";
import { createStyles } from "antd-style";
import { handleRequestError } from "../../../utils/handleRequestError";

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

interface StaffCreateModalProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function StaffCreateModal({ onCancel, onSuccess }: StaffCreateModalProps) {
  const { styles } = useStyles();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await staffApi.createStaff(values);
      message.success("Tạo nhân viên mới thành công");
      onCancel();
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
      open
      onCancel={onCancel}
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
        <Button key="cancel" onClick={onCancel} className={styles.cancelBtn}>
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
      <StaffForm form={form} classNames={styles} />
    </Modal>
  );
}
