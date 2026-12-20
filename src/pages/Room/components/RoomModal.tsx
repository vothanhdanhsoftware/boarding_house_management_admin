import { Modal } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import type { Room, RoomFormValues } from "../../../types/room";
import { RoomForm } from "./RoomForm";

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
      destroyOnHidden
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
