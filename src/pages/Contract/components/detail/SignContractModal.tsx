import React from "react";
import { Alert, Flex, Modal, Spin, Typography } from "antd";
import {
  CheckCircleOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { getFullUrl } from "../../../../utils/helper";
import { SignaturePad } from "../shared";

const { Text } = Typography;

interface SignContractModalProps {
  open: boolean;
  onCancel: () => void;
  signatureImage: string | null;
  isUploadingSignature: boolean;
  onSignatureSave: (dataUrl: string) => void;
  onConfirmSignature: () => void;
  signContractMutation: UseMutationResult<
    unknown,
    Error,
    {
      contractId: number;
      tenantSignatureUrl: string;
    },
    unknown
  >;
}

export const SignContractModal: React.FC<SignContractModalProps> = ({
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
        <div className="flex items-center gap-2 font-semibold">
          <SafetyCertificateOutlined className="text-blue-600" />
          <span>Ký tên điện tử — Khách thuê</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      onOk={onConfirmSignature}
      okText="Hoàn tất & ký hợp đồng"
      cancelText="Hủy"
      okButtonProps={{ disabled: !signatureImage }}
      confirmLoading={signContractMutation.isPending}
      width={650}
      destroyOnHidden
    >
      <div className="pt-2">
        <Text type="secondary" className="mb-3 block text-sm">
          Vẽ chữ ký trực tiếp vào khung bên dưới và bấm{" "}
          <Text strong>Lưu chữ ký</Text> trước khi xác nhận hoàn tất.
        </Text>

        <SignaturePad onSave={onSignatureSave} />

        {isUploadingSignature && (
          <Flex align="center" justify="center" gap={8} className="my-3">
            <Spin size="small" />
            <Text type="secondary">Đang tải chữ ký lên máy chủ...</Text>
          </Flex>
        )}

        {signatureImage && (
          <Alert
            className="mt-4"
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
            title={
              <Flex align="center" gap={12} wrap>
                <span>Đã lưu chữ ký nháp thành công</span>
                <img
                  src={getFullUrl(signatureImage)}
                  alt="Chữ ký đã vẽ"
                  className="h-12 rounded border border-slate-200 bg-white object-contain p-1"
                />
              </Flex>
            }
          />
        )}
      </div>
    </Modal>
  );
};
