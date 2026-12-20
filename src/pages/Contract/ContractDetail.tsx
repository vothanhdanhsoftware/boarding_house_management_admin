import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Button,
  Typography,
  Form,
  Spin,
  message,
  Empty,
  Tabs,
} from "antd";
import {
  ArrowLeftOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractApi } from "../../api/contract.api";
import { base64ToFile } from "../../utils/helper";
import { formatDateTime } from "../../utils/dataFormat";
import { uploadApi } from "../../api/upload.api";
import { ContractStatus, type Contract, type CreateCoTenantDto } from "../../types/contract";
import dayjs from "dayjs";
import { handleRequestError } from "../../utils/handleRequestError";
import {
  AddCoTenantModal,
  ContractPaperView,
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

  // FETCH CONTRACT DETAILS
  const {
    data: contract,
    isLoading,
    error,
  } = useQuery<Contract>({
    queryKey: ["contract", contractId],
    queryFn: () => contractApi.getContractById(contractId),
    enabled: !isNaN(contractId),
  });

  // CONFIRM / ACTIVATE CONTRACT MUTATION
  const confirmMutation = useMutation({
    mutationFn: (id: number) => contractApi.confirmContract(id),
    onSuccess: () => {
      message.success("Kích hoạt hợp đồng thành công");
      queryClient.invalidateQueries({ queryKey: ["contract", contractId] });
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: (err) => {
      handleRequestError(err);
    },
  });

  // ADD CO-TENANT MUTATION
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

  // SIGN CONTRACT MUTATION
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spin size="large" />
        <Text type="secondary">Đang tải thông tin hợp đồng...</Text>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Empty description="Không tìm thấy thông tin hợp đồng hoặc đã có lỗi xảy ra" />
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/admin/contracts/list")}
        >
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const handleSignatureSave = async (dataUrl: string) => {
    try {
      setIsUploadingSignature(true);
      // Convert base64 to file
      const file = base64ToFile(dataUrl, `signature_${Date.now()}.png`);
      // Upload to server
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
    <div className="p-4 sm:p-6 lg:p-8 min-h-full">
      <div className="max-w-7xl mx-auto printable-area">
        {/* Navigation & Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 no-print">
          <div>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/admin/contracts/list")}
              className="text-gray-500 hover:text-indigo-600 font-medium mb-3 pl-0 flex items-center gap-1"
            >
              Quay lại danh sách hợp đồng
            </Button>
            <div className="flex flex-wrap items-center gap-3">
              <Title
                level={2}
                className="!mb-0 !text-xl sm:!text-2xl !font-black text-[#0f2240] tracking-tight"
              >
                <span className="font-mono text-indigo-600">
                  {contract.contractNumber}
                </span>
              </Title>
              <ContractStatusTag status={contract.status} />
            </div>
            <Text type="secondary" className="text-sm mt-1 block">
              Tạo bởi:{" "}
              <strong>
                {contract.creator?.username ||
                  contract.staff?.fullName ||
                  "Hệ thống"}
              </strong>{" "}
              | Ngày tạo: {formatDateTime(contract.createdAt)}
            </Text>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
            <Button
              icon={<PrinterOutlined />}
              size="large"
              onClick={handlePrint}
              className="rounded-xl font-bold text-[#0f2240] border-gray-200 hover:border-indigo-400 hover:text-indigo-600 shadow-sm"
            >
              In Hợp Đồng
            </Button>

            {contract.status === ContractStatus.PENDING && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                size="large"
                loading={confirmMutation.isPending}
                onClick={() => confirmMutation.mutate(contract.id)}
                className="rounded-xl font-bold bg-[#0f2240] hover:!bg-[#1a3a6b] border-none shadow-md shadow-indigo-100"
              >
                Kích Hoạt Hợp Đồng
              </Button>
            )}

            {contract.status === ContractStatus.PENDING &&
              !contract.tenantSignatureUrl && (
                <Button
                  type="primary"
                  icon={<SafetyCertificateOutlined />}
                  size="large"
                  onClick={() => setIsSignModalOpen(true)}
                  className="rounded-xl font-bold bg-green-600 hover:!bg-green-700 border-none shadow-md"
                >
                  Ký Tên Điện Tử
                </Button>
              )}
          </div>
        </div>

        {/* PRINT ONLY HEADER */}
        <div className="print-only mb-6 hidden">
          <div className="text-center">
            <Title level={3} className="uppercase font-black !m-0">
              Thông Tin Hợp Đồng Chi Tiết
            </Title>
            <Text type="secondary">
              Mã hợp đồng: {contract.contractNumber} | Ngày in:{" "}
              {dayjs().format("DD/MM/YYYY HH:mm")}
            </Text>
          </div>
        </div>

        {/* Tab Layout */}
        <Tabs
          defaultActiveKey="overview"
          type="card"
          className="no-print border-none custom-tabs"
          items={[
            {
              key: "overview",
              label: (
                <span className="font-bold px-2 py-1 flex items-center gap-2">
                  <FileTextOutlined /> Tổng quan & Thông tin
                </span>
              ),
              children: <OverviewTab contract={contract} onAddCoTenant={() => setIsCoTenantModalOpen(true)} onSignContract={() => setIsSignModalOpen(true)} />,
            },
            {
              key: "paper",
              label: (
                <span className="font-bold px-2 py-1 flex items-center gap-2">
                  <FileTextOutlined /> Văn bản hợp đồng chính thức
                </span>
              ),
              children: (
                <ContractPaperView contract={contract} />
              ),
            },
          ]}
        />
      </div>

      {/* MODAL: ADD CO-TENANT */}
      <AddCoTenantModal
        open={isCoTenantModalOpen}
        onCancel={() => setIsCoTenantModalOpen(false)}
        contractId={contract.id}
        addCoTenantMutation={addCoTenantMutation}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["contract", contractId] })}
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
