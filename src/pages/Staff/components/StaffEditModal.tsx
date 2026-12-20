import { Button, Form, message, Modal } from "antd";
import { CloseOutlined, EditOutlined } from "@ant-design/icons";
import { StaffForm } from "./StaffForm";
import { useState } from "react";
import { staffApi } from "../../../api/staff.api";
import { createStyles } from "antd-style";
import { handleRequestError } from "../../../utils/handleRequestError";
import type { Staff } from "../../../types/staff";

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

interface StaffEditModalProps {
  staff: Staff;
  onCancel: () => void;
  onSuccess: () => void;
}

export function StaffEditModal({ staff, onCancel, onSuccess }: StaffEditModalProps) {
  const { styles } = useStyles();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await staffApi.updateStaff(staff.id, values);
      message.success("Cập nhật thông tin thành công");
      onCancel();
      onSuccess();
    } catch (error: unknown) {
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
          <EditOutlined />
          <span>Chỉnh sửa thông tin nhân viên</span>
        </>
      }
      className={styles.modal}
      width={800}
      centered
      footer={[
        <Button key="cancel" onClick={onCancel} className={styles.cancelBtn}>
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
      <StaffForm form={form} staff={staff} classNames={styles} />
    </Modal>
  );
}
