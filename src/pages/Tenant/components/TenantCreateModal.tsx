import { Button, message, Modal } from "antd";
import { UserAddOutlined, CloseOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState, forwardRef } from "react";
import { Form } from "antd";
import { tenantApi } from "../../../api/tenant.api";
import { createStyles } from "antd-style";
import { TenantForm } from "./TenantForm";
import { handleRequestError } from "../../../utils/handleRequestError";
import type { UploadFile } from "antd";
import type { CreateTenantRequest } from "../../../types/tenant";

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
      top: "24px",
      right: "24px",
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
      color: "#137fdeff !important",
      borderColor: "#137fdeff !important",
    },
  },
  submitBtn: {
    height: "44px",
    borderRadius: "10px",
    padding: "0 24px",
    fontSize: "15px",
    fontWeight: 500,
    background: "#137fdeff",
    borderColor: "#137fdeff",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
}));

export interface TenantCreateModalRef {
  handleOpen: () => void;
}

interface TenantCreateModalProps {
  onSuccess: () => void;
}

export const TenantCreateModal = forwardRef<
  TenantCreateModalRef,
  TenantCreateModalProps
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

      const payload: CreateTenantRequest = {
        ...values,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.toISOString()
          : null,
        avatarUrl: values.avatarUrl?.[0]?.response?.url || null,
        idCardImages:
          values.idCardImages
            ?.map((file: UploadFile) => file.response?.url)
            .filter(Boolean) || [],
      };

      await tenantApi.createTenant(payload);
      message.success("Tạo khách thuê mới thành công");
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
          <span>Thêm khách thuê mới</span>
        </>
      }
      className={styles.modal}
      width={700}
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
          <UserAddOutlined /> Tạo khách thuê
        </Button>,
      ]}
    >
      <TenantForm key="create" form={form} mode="create" />
    </Modal>
  );
});
