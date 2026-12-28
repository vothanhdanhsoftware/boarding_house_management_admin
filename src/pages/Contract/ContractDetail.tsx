import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Empty,
  Flex,
  Form,
  Space,
  Spin,
  Typography,
  message,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  PrinterOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractApi } from "../../api/contract.api";
import { base64ToFile } from "../../utils/helper";
import { formatDateTime } from "../../utils/dataFormat";
import { uploadApi } from "../../api/upload.api";
import {
  ContractStatus,
  type Contract,
  type CreateCoTenantDto,
} from "../../types/contract";
import { handleRequestError } from "../../utils/handleRequestError";
import {
  AddCoTenantModal,
  OverviewTab,
  SignContractModal,
} from "./components/detail";
import { ContractStatusTag } from "./components/list";
import "./contract-detail.css";

const { Title, Text } = Typography;

export const ContractDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isCoTenantModalOpen, setIsCoTenantModalOpen] = useState(false);
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const [form] = Form.useForm();

  const contractId = Number(id);

  const {
    data: contract,
    isLoading,
    error,
  } = useQuery<Contract>({
    queryKey: ["contract", contractId],
    queryFn: () => contractApi.getContractById(contractId),
    enabled: !isNaN(contractId),
  });

  const confirmMutation = useMutation({
    mutationFn: (targetId: number) => contractApi.confirmContract(targetId),
    onSuccess: () => {
      message.success("Kích hoạt hợp đồng thành công");
      queryClient.invalidateQueries({ queryKey: ["contract", contractId] });
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: (err) => {
      handleRequestError(err);
    },
  });

  const addCoTenantMutation = useMutation({
    mutationFn: (data: CreateCoTenantDto) => contractApi.addCoTenant(data),
    onSuccess: () => {
      message.success("Thêm người ở ghép thành công");
      setIsCoTenantModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ["contract", contractId] });
    },
    onError: (err) => {
      handleRequestError(err);
    },
  });

  const signContractMutation = useMutation({
    mutationFn: (data: { contractId: number; tenantSignatureUrl: string }) =>
      contractApi.uploadSignature(data),
    onSuccess: () => {
      message.success("Ký tên hợp đồng thành công");
      setIsSignModalOpen(false);
      setSignatureImage(null);
      queryClient.invalidateQueries({ queryKey: ["contract", contractId] });
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: (err) => {
      handleRequestError(err);
    },
  });

  if (isLoading) {
    return (
      <Card>
        <div className="flex flex-col items-center justify-center min-h-[55vh] gap-3">
          <Spin size="large" />
          <Text type="secondary">Đang tải thông tin hợp đồng...</Text>
        </div>
      </Card>
    );
  }

  if (error || !contract) {
    return (
      <Card>
        <div className="flex flex-col items-center justify-center min-h-[55vh] gap-4">
          <Empty description="Không tìm thấy thông tin hợp đồng hoặc đã có lỗi xảy ra" />
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/contracts/list")}
          >
            Quay lại danh sách
          </Button>
        </div>
      </Card>
    );
  }

  const handleSignatureSave = async (dataUrl: string) => {
    try {
      setIsUploadingSignature(true);
      const file = base64ToFile(dataUrl, `signature_${Date.now()}.png`);
      const res = await uploadApi.uploadSingle(file);
      setSignatureImage(res.url);
      message.success("Lưu chữ ký nháp thành công!");
    } catch (err) {
      console.error(err);
      message.error("Không thể upload chữ ký lên máy chủ");
    } finally {
      setIsUploadingSignature(false);
    }
  };

  const handleConfirmSignature = () => {
    if (!signatureImage) {
      message.warning("Vui lòng ký tên trước khi xác nhận");
      return;
    }
    signContractMutation.mutate({
      contractId: contract.id,
      tenantSignatureUrl: signatureImage,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="contract-detail-page">
      {/* Compact Header Card */}
      <Card style={{ marginBottom: 16 }} className="no-print">
        <Flex align="center" justify="space-between" wrap gap={12}>
          <div>
            <Flex align="center" gap={10} wrap>
              <Title level={4} style={{ margin: 0 }}>
                Chi tiết hợp đồng:{" "}
                <span className="font-mono text-indigo-600">
                  {contract.contractNumber}
                </span>
              </Title>
              <ContractStatusTag status={contract.status} />
            </Flex>
            <Text type="secondary" className="mt-1 block text-xs sm:text-sm">
              Tạo bởi:{" "}
              <Text strong>
                {contract.creator?.username ||
                  contract.staff?.fullName ||
                  "Hệ thống"}
              </Text>{" "}
              · Ngày tạo: {formatDateTime(contract.createdAt)}
            </Text>
          </div>

          <Space wrap>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/admin/contracts/list")}
            >
              Danh sách hợp đồng
            </Button>

            <Button icon={<PrinterOutlined />} onClick={handlePrint}>
              In hợp đồng
            </Button>

            {contract.status === ContractStatus.PENDING &&
              !contract.tenantSignatureUrl && (
                <Button
                  icon={<SafetyCertificateOutlined />}
                  onClick={() => setIsSignModalOpen(true)}
                >
                  Ký tên điện tử
                </Button>
              )}

            {contract.status === ContractStatus.PENDING && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                loading={confirmMutation.isPending}
                onClick={() => confirmMutation.mutate(contract.id)}
              >
                Kích hoạt hợp đồng
              </Button>
            )}
          </Space>
        </Flex>
      </Card>

      {/* Main Workspace */}
      <OverviewTab
        contract={contract}
        onAddCoTenant={() => setIsCoTenantModalOpen(true)}
        onSignContract={() => setIsSignModalOpen(true)}
      />

      {/* MODAL: ADD CO-TENANT */}
      <AddCoTenantModal
        open={isCoTenantModalOpen}
        onCancel={() => setIsCoTenantModalOpen(false)}
        contractId={contract.id}
        addCoTenantMutation={addCoTenantMutation}
        onSuccess={() =>
          queryClient.invalidateQueries({ queryKey: ["contract", contractId] })
        }
      />

      {/* MODAL: SIGN CONTRACT */}
      <SignContractModal
        open={isSignModalOpen}
        onCancel={() => setIsSignModalOpen(false)}
        signatureImage={signatureImage}
        isUploadingSignature={isUploadingSignature}
        onSignatureSave={handleSignatureSave}
        onConfirmSignature={handleConfirmSignature}
        signContractMutation={signContractMutation}
      />
    </div>
  );
};

export default ContractDetail;
