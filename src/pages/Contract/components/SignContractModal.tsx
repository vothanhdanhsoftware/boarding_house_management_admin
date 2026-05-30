import React from "react";
import { Modal, Button, Typography, Spin } from "antd";
import { SafetyCertificateOutlined, CheckCircleOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { getFullUrl } from "../../../utils/helper";
import SignaturePad from "./SignaturePad";
const { Text } = Typography;

interface SignContractModalProps {
  open: boolean;
  onCancel: () => void;
  signatureImage: string | null;
  isUploadingSignature: boolean;
  onSignatureSave: (dataUrl: string) => void;
  onConfirmSignature: () => void;
  signContractMutation: UseMutationResult<unknown, Error, {
    contractId: number;
    tenantSignatureUrl: string;
  }, unknown>;
}

const SignContractModal: React.FC<SignContractModalProps> = ({
  open,
  onCancel,
  signatureImage,
  isUploadingSignature,
  onSignatureSave,
  onConfirmSignature,
  signContractMutation,
}) => {
  return (
    <Modal
      title={
        <div className="flex items-center gap-2 text-[#0f2240] font-extrabold text-lg border-b border-gray-100 pb-3">
          <SafetyCertificateOutlined className="text-green-600" />
          <span>Ký Tên Điện Tử - Khách Thuê</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={650}
      destroyOnClose
    >
      <div className="mt-4">
        <Text type="secondary" className="block mb-4 text-xs sm:text-sm">
          Ký trực tiếp bằng cách vẽ chữ ký của bạn lên ô bảng vẽ dưới đây. Chữ
          ký này sẽ được nhúng vào hợp đồng chính thức.
        </Text>

        <SignaturePad onSave={onSignatureSave} />

        {isUploadingSignature && (
          <div className="text-center my-3 text-indigo-600 font-semibold flex items-center justify-center gap-2">
            <Spin size="small" /> Đang tải chữ ký lên máy chủ...
          </div>
        )}

        {signatureImage && (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-xl text-center sm:text-left">
            <CheckCircleOutlined className="text-green-500 text-xl shrink-0" />
            <span className="text-green-700 font-semibold text-sm">
              Đã lưu chữ ký nháp thành công
            </span>
            <img
              src={getFullUrl(signatureImage)}
              alt="Chữ ký đã vẽ"
              className="h-14 sm:h-16 ml-0 sm:ml-4 border border-gray-200 rounded-lg bg-white object-contain p-1 shadow-sm"
            />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
          <Button
            onClick={onCancel}
            className="rounded-xl px-5 h-11 font-semibold"
          >
            Hủy bỏ
          </Button>
          <Button
            type="primary"
            disabled={!signatureImage}
            loading={signContractMutation.isPending}
            onClick={onConfirmSignature}
            className={`rounded-xl px-6 h-11 font-bold shadow-md ${
              signatureImage ? "bg-green-600 hover:!bg-green-700 border-none text-white" : ""
            }`}
          >
            Hoàn tất & Ký hợp đồng
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SignContractModal;