import { Button, message, Modal } from "antd";
import { EditOutlined, CloseOutlined } from "@ant-design/icons";
import { useImperativeHandle, useState, forwardRef } from "react";
import { Form } from "antd";
import { tenantApi } from "../../../api/tenant.api";
import { createStyles } from "antd-style";
import { TenantForm } from "./TenantForm";
import { handleRequestError } from "../../../utils/handleRequestError";
import type { Tenant, UpdateTenantRequest } from "../../../types/tenant";
import type { UploadFile } from "antd";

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

export interface TenantEditModalRef {
  handleOpen: (tenant: Tenant) => void;
}

interface TenantEditModalProps {
  onSuccess: () => void;
}

export const TenantEditModal = forwardRef<
  TenantEditModalRef,
  TenantEditModalProps
>(({ onSuccess }, ref) => {
  const { styles } = useStyles();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);

  useImperativeHandle(ref, () => ({
    handleOpen: (tenant: Tenant) => {
      setCurrentTenant(tenant);
      setVisible(true);
    },
  }));

  const handleClose = () => {
    setVisible(false);
    setCurrentTenant(null);
  };

  const handleSubmit = async () => {
    try {
      if (!currentTenant) return;
      const values = await form.validateFields();
      setLoading(true);

      // Format data
      const payload: UpdateTenantRequest = {
        ...values,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.toISOString()
          : null,
        avatarUrl:
          values.avatarUrl?.[0]?.response?.url ||
          values.avatarUrl?.[0]?.url ||
          null,
        idCardImages:
          values.idCardImages
            ?.map((file: UploadFile) => file.response?.url || file.url)
            .filter(Boolean) || [],
      };

      // Clean URLs if they are absolute for the API
      if (payload.avatarUrl?.startsWith("http")) {
        const apiUrl =
          import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
        const baseUrl = apiUrl.replace("/api/v1", "");
        payload.avatarUrl = payload.avatarUrl.replace(baseUrl, "");
      }

      if (payload.idCardImages) {
        payload.idCardImages = payload.idCardImages.map((url: string) => {
          if (url.startsWith("http")) {
            const apiUrl =
              import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
            const baseUrl = apiUrl.replace("/api/v1", "");
            return url.replace(baseUrl, "");
          }
          return url;
        });
      }

      await tenantApi.updateTenant(currentTenant.id, payload);
      message.success("Cập nhật thông tin khách thuê thành công");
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
          <EditOutlined />
          <span>Chỉnh sửa thông tin khách thuê</span>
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
          <EditOutlined /> Lưu thay đổi
        </Button>,
      ]}
    >
      <TenantForm
        key={currentTenant?.id}
        form={form}
        mode="edit"
        initialValues={currentTenant}
      />
    </Modal>
  );
});
