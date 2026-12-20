import { Modal } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { createStyles } from "antd-style";
import type { CreateServiceRequest, Service } from "../../../types/service";
import { ServiceForm } from "./ServiceForm";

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
      right: "20px",
      "&:hover": {
        background: "rgba(255,255,255,0.1)",
      },
    },
    ".ant-modal-body": {
      padding: "24px",
    },
  },
}));

type Mode = "create" | "edit";

interface ServiceModalProps {
  mode: Mode;
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateServiceRequest) => void;
  loading?: boolean;
  initialData?: Service | null;
}

export const ServiceModal = ({
  mode,
  open,
  onCancel,
  onSubmit,
  loading,
  initialData,
}: ServiceModalProps) => {
  const { styles } = useStyles();

  const getTitle = () => {
    switch (mode) {
      case "create":
        return (
          <>
            <PlusOutlined />
            <span>Thêm dịch vụ mới</span>
          </>
        );
      case "edit":
        return (
          <>
            <EditOutlined />
            <span>Cập nhật thông tin dịch vụ</span>
          </>
        );
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={650}
      centered
      destroyOnHidden
      className={styles.modal}
    >
      <ServiceForm
        initialValues={initialData}
        onSubmit={onSubmit}
        onCancel={onCancel}
        loading={loading}
      />
    </Modal>
  );
};
