import { Modal } from "antd";
import type { Room, RoomFormValues } from "../../../types/room";
import { RoomForm } from "./RoomForm";

type Mode = "create" | "edit";

interface RoomModalProps {
  mode: Mode;
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: RoomFormValues) => void;
  loading?: boolean;
  initialData?: Room | null; // Changed from initialValues to initialData to match RoomPage.tsx
}

export const RoomModal = ({
  mode,
  open,
  onCancel,
  onSubmit,
  loading,
  initialData,
}: RoomModalProps) => {
  const getTitle = () => {
    switch (mode) {
      case "create":
        return "Thêm phòng mới";
      case "edit":
        return "Cập nhật phòng";
    }
  };
  return (
    <Modal
      title={getTitle()}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={700}
      centered
    >
      {(mode === "create" || mode === "edit") && (
        <RoomForm
          initialValues={initialData}
          onSubmit={onSubmit}
          onCancel={onCancel}
          loading={loading}
        />
      )}
    </Modal>
  );
};

export default RoomModal;
