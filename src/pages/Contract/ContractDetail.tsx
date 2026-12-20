import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Tag,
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
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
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
import ContractPaperView from "./components/ContractPaperView";
import OverviewTab from "./components/OverviewTab";
import AddCoTenantModal from "./components/AddCoTenantModal";
import SignContractModal from "./components/SignContractModal";

const { Title, Text } = Typography;

export const ContractDetal: React.FC = () => {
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

  const getStatusConfig = (status: string) => {
    const statusMap: Record<
      string,
      { color: string; icon: React.ReactNode; text: string }
    > = {
      ACTIVE: {
        color: "success",
        icon: <CheckCircleOutlined />,
        text: "Đang hiệu lực",
      },
      PENDING: {
        color: "warning",
        icon: <ClockCircleOutlined />,
        text: "Chờ kích hoạt",
      },
      EXPIRED: {
        color: "error",
        icon: <ExclamationCircleOutlined />,
        text: "Hết hạn",
      },
      DRAFT: {
        color: "default",
        icon: <SyncOutlined />,
        text: "Bản nháp",
      },
      TERMINATED: {
        color: "default",
        icon: <CloseCircleOutlined />,
        text: "Đã thanh lý",
      },
    };

    return (
      statusMap[status] || {
        color: "default",
        icon: <SyncOutlined />,
        text: status,
      }
    );
  };

  const statusConfig = getStatusConfig(contract.status);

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
              <Tag
                color={statusConfig.color}
                icon={statusConfig.icon}
                className="rounded-full px-3 py-0.5 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                {statusConfig.text}
              </Tag>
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

      {/* Modern styles & media print */}
      <style>{`
        /* Global & Print styles */
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-area, .printable-area * {
            visibility: hidden;
          }
          .print-only-block, .print-only-block * {
            visibility: visible;
          }
          .print-only-block {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: block !important;
            padding: 0;
            margin: 0;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          @page {
            size: A4;
            margin: 1.5cm;
          }
        }

        .custom-tabs .ant-tabs-nav {
          margin-bottom: 20px;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .custom-tabs .ant-tabs-tab {
          border-radius: 12px 12px 0 0 !important;
          background: #fcfcfd !important;
          border-color: #f0f0f0 !important;
          transition: all 0.3s;
          padding: 8px 16px !important;
        }

        .custom-tabs .ant-tabs-tab-active {
          background: #ffffff !important;
          border-bottom-color: #ffffff !important;
        }
        
        .custom-tabs .ant-tabs-tab-active .ant-tabs-tab-btn {
          color: #4f46e5 !important;
        }

        .descriptions-premium .ant-descriptions-item-label {
          color: #6b7280;
          font-weight: 600;
          font-size: 13px;
          padding-bottom: 8px;
        }

        .descriptions-premium .ant-descriptions-item-content {
          color: #1f2937;
          font-size: 14px;
          padding-bottom: 8px;
        }

        .room-desc-premium .ant-descriptions-item {
          padding-bottom: 12px;
        }
        .room-desc-premium .ant-descriptions-item-label {
          color: #888888;
          font-weight: 500;
          font-size: 12px;
        }
        .room-desc-premium .ant-descriptions-item-content {
          color: #1a1a1a;
          font-size: 13px;
        }

        .modern-table .ant-table-thead > tr > th {
          background: #f9fafb;
          color: #6b7280;
          font-weight: 700;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 12px 16px;
          border-bottom: 1px solid #f3f4f6;
        }
        
        .modern-table .ant-table-tbody > tr > td {
          padding: 12px 16px;
          border-bottom: 1px solid #f9fafb;
        }

        .room-carousel .slick-dots-bottom {
          bottom: 12px;
        }

        .room-carousel .slick-dots li button {
          background: #ffffff;
          opacity: 0.4;
        }
        .room-carousel .slick-dots li.slick-active button {
          background: #ffffff;
          opacity: 1;
        }
      `}</style>
    </div>
  );
};

export default ContractDetal;
