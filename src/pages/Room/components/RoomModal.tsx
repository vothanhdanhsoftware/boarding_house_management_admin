import { Modal } from "antd";
import { PlusOutlined, EditOutlined } from "@ant-design/icons";
import type { Room, RoomFormValues } from "../../../types/room";
import { RoomForm } from "./RoomForm";
import { createStyles } from "antd-style";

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

interface RoomModalProps {
  mode: Mode;
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: RoomFormValues) => void;
  loading?: boolean;
  initialData?: Room | null;
  onRefresh?: () => void;
}

export const RoomModal = ({
  mode,
  open,
  onCancel,
  onSubmit,
  loading,
  initialData,
  onRefresh,
}: RoomModalProps) => {
  const { styles } = useStyles();

  const getTitle = () => {
    switch (mode) {
      case "create":
        return (
          <>
            <PlusOutlined />
            <span>Thêm phòng mới</span>
          </>
        );
      case "edit":
        return (
          <>
            <EditOutlined />
            <span>Cập nhật thông tin phòng</span>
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
      width={750}
      centered
      className={styles.modal}
    >
      {(mode === "create" || mode === "edit") && (
        <RoomForm
          initialValues={initialData}
          onSubmit={onSubmit}
          onCancel={onCancel}
          loading={loading}
          onRefresh={onRefresh}
        />
      )}
    </Modal>
  );
};

export default RoomModal;
