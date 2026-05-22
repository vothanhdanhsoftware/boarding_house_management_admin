import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Descriptions,
  Tag,
  Button,
  Table,
  Typography,
  Space,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Spin,
  message,
  Divider,
  Empty,
  Tabs,
  Avatar,
  Carousel,
} from "antd";
import {
  ArrowLeftOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  CalendarOutlined,
  DollarOutlined,
  PhoneOutlined,
  MailOutlined,
  IdcardOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  PlusOutlined,
  UserAddOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractApi } from "../../api/contract.api";
import { formatCurrency, getFullUrl, base64ToFile } from "../../utils/helper";
import { formatDateTime } from "../../utils/dataFormat";
import { uploadApi } from "../../api/upload.api";
import { ContractStatus, type Contract } from "../../types/contract";
import SignaturePad from "./components/SignaturePad";
import dayjs from "dayjs";
import { RULES, TERMINATION_RULES } from "../../utils/ruleContract";
import { handleRequestError } from "../../utils/handleRequestError";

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
    mutationFn: (data: {
      contractId: number;
      fullName: string;
      idNumber: string;
      phone: string;
      dateOfBirth?: string;
      gender?: string;
      note?: string;
    }) => contractApi.addCoTenant(data),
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

  const handleAddCoTenant = (values) => {
    addCoTenantMutation.mutate({
      contractId: contract.id,
      fullName: values.fullName,
      idNumber: values.idNumber,
      phone: values.phone,
      dateOfBirth: values.dateOfBirth
        ? values.dateOfBirth.format("YYYY-MM-DD")
        : undefined,
      gender: values.gender,
      note: values.note,
    });
  };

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

  const serviceColumns = [
    {
      title: "Tên dịch vụ",
      dataIndex: "serviceName",
      key: "serviceName",
      render: (text: string) => (
        <Text strong className="text-[#0f2240]">
          {text}
        </Text>
      ),
    },
    {
      title: "Đơn giá",
      dataIndex: "unitPrice",
      key: "unitPrice",
      align: "right" as const,
      render: (val: number) => (
        <Text className="font-semibold text-orange-600">
          {formatCurrency(val)}
        </Text>
      ),
    },
    {
      title: "Đơn vị tính",
      dataIndex: "unit",
      key: "unit",
      render: (unit: string) => (
        <Tag color="blue" className="rounded-full">
          {unit}
        </Tag>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "success" : "default"} className="rounded-full">
          {isActive ? "Đang hoạt động" : "Tạm ngưng"}
        </Tag>
      ),
    },
  ];

  const roommateColumns = [
    {
      title: "Họ và tên",
      dataIndex: "fullName",
      key: "fullName",
      render: (text: string) => (
        <Text strong className="text-[#0f2240]">
          {text}
        </Text>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (phone: string) =>
        phone ? <Text>{phone}</Text> : <Text type="secondary">-</Text>,
    },
    {
      title: "Số CCCD",
      dataIndex: "idNumber",
      key: "idNumber",
      render: (idNumber: string) =>
        idNumber ? (
          <Text copyable>{idNumber}</Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: "Ngày sinh",
      dataIndex: "dateOfBirth",
      key: "dateOfBirth",
      render: (dob: string) =>
        dob ? (
          <Text>{dayjs(dob).format("DD/MM/YYYY")}</Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      render: (gender: string) => {
        if (gender === "MALE" || gender === "Nam" || gender === "nam")
          return <Tag color="blue">Nam</Tag>;
        if (gender === "FEMALE" || gender === "Nữ" || gender === "nữ")
          return <Tag color="pink">Nữ</Tag>;
        return gender ? <Tag>{gender}</Tag> : <Text type="secondary">-</Text>;
      },
    },
  ];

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

            <Button
              type="primary"
              icon={<UserAddOutlined />}
              size="large"
              onClick={() => setIsCoTenantModalOpen(true)}
              className="rounded-xl font-bold bg-indigo-600 hover:!bg-indigo-700 border-none shadow-md"
            >
              Người Ở Ghép
            </Button>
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
              children: (
                <Row gutter={[24, 24]}>
                  {/* Left Column: Tenant & Roommates & Services */}
                  <Col xs={24} lg={16} className="flex flex-col gap-6">
                    {/* Key Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        {
                          label: "Phòng Trọ",
                          value: contract.room?.roomCode || "N/A",
                          icon: <HomeOutlined />,
                          color: "indigo",
                        },
                        {
                          label: "Giá Thuê/Tháng",
                          value: formatCurrency(contract.monthlyRent),
                          icon: <DollarOutlined />,
                          color: "green",
                        },
                        {
                          label: "Tiền Đặt Cọc",
                          value: formatCurrency(contract.depositAmount),
                          icon: <SafetyCertificateOutlined />,
                          color: "orange",
                          tag: contract.depositPaid ? (
                            <Tag
                              color="success"
                              className="rounded-full m-0 scale-90"
                            >
                              Đã thu
                            </Tag>
                          ) : (
                            <Tag
                              color="warning"
                              className="rounded-full m-0 scale-90"
                            >
                              Chưa thu
                            </Tag>
                          ),
                        },
                        {
                          label: "Thời Hạn Thuê",
                          value: `${contract.durationMonths} tháng`,
                          subText: `Ngày vào: ${dayjs(contract.startDate).format("DD/MM/YYYY")}`,
                          icon: <CalendarOutlined />,
                          color: "rose",
                        },
                      ].map((item, i) => (
                        <Card
                          key={i}
                          bordered={false}
                          className="rounded-2xl shadow-sm border border-gray-100/50 hover:shadow-md transition-all flex flex-col justify-between"
                          bodyStyle={{
                            padding: "16px",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[13px] font-bold text-gray-400 uppercase tracking-wider block">
                              {item.label}
                            </span>
                            <div
                              className={`w-8 h-8 rounded-xl bg-${item.color}-50 text-${item.color}-500 flex items-center justify-center text-sm shrink-0`}
                            >
                              {item.icon}
                            </div>
                          </div>
                          <div className="mt-auto">
                            <Title
                              level={4}
                              className="!m-0 !font-extrabold text-[#0f2240]"
                            >
                              {item.value}
                            </Title>
                            {item.subText && (
                              <Text
                                type="secondary"
                                className="text-xs mt-1 block font-medium"
                              >
                                {item.subText}
                              </Text>
                            )}
                            {item.tag && (
                              <div className="mt-1.5">{item.tag}</div>
                            )}
                          </div>
                        </Card>
                      ))}
                    </div>

                    {/* Tenant Main Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 p-2"
                      title={
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            size="large"
                            icon={<UserOutlined />}
                            className="bg-indigo-50 text-indigo-500"
                          />
                          <div>
                            <span className="font-extrabold text-[#0f2240] text-base block leading-tight">
                              Thông tin khách thuê đại diện
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              Đại diện ký hợp đồng thuê trọ
                            </span>
                          </div>
                        </div>
                      }
                    >
                      <Descriptions
                        column={{ xs: 1, sm: 2 }}
                        bordered={false}
                        size="middle"
                        className="descriptions-premium"
                      >
                        <Descriptions.Item
                          label={
                            <Space>
                              <UserOutlined className="text-gray-400" /> Họ và
                              tên
                            </Space>
                          }
                        >
                          <Text strong className="text-[#0f2240]">
                            {contract.tenant?.fullName}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <PhoneOutlined className="text-gray-400" /> Điện
                              thoại
                            </Space>
                          }
                        >
                          <Text strong>{contract.tenant?.phone}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <MailOutlined className="text-gray-400" /> Email
                            </Space>
                          }
                        >
                          <Text>{contract.tenant?.email || "Chưa có"}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <IdcardOutlined className="text-gray-400" /> Số
                              CCCD
                            </Space>
                          }
                        >
                          <Text strong>
                            {contract.tenant?.idNumber || "Chưa có"}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <CalendarOutlined className="text-gray-400" />{" "}
                              Ngày sinh
                            </Space>
                          }
                        >
                          <Text>
                            {contract.tenant?.dateOfBirth
                              ? dayjs(contract.tenant.dateOfBirth).format(
                                  "DD/MM/YYYY",
                                )
                              : "Chưa có"}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <UserOutlined className="text-gray-400" /> Giới
                              tính
                            </Space>
                          }
                        >
                          <Text>
                            {contract.tenant?.gender === "MALE" ||
                            contract.tenant?.gender === "Nam"
                              ? "Nam"
                              : contract.tenant?.gender === "FEMALE" ||
                                  contract.tenant?.gender === "Nữ"
                                ? "Nữ"
                                : "Chưa cập nhật"}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <Space>
                              <EnvironmentOutlined className="text-gray-400" />{" "}
                              Địa chỉ tạm trú
                            </Space>
                          }
                          span={2}
                        >
                          <Text>{contract.tenant?.address || "Chưa có"}</Text>
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>

                    {/* Roommates Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 p-2"
                      title={
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              size="large"
                              icon={<TeamOutlined />}
                              className="bg-indigo-50 text-indigo-500"
                            />
                            <div>
                              <span className="font-extrabold text-[#0f2240] text-base block leading-tight">
                                Thành viên ở ghép (Roommates)
                              </span>
                              <span className="text-xs text-gray-400 font-medium">
                                Danh sách các thành viên ở cùng phòng
                              </span>
                            </div>
                          </div>
                          <Button
                            type="dashed"
                            icon={<PlusOutlined />}
                            size="small"
                            onClick={() => setIsCoTenantModalOpen(true)}
                            className="rounded-lg hover:border-indigo-400 hover:text-indigo-600 text-xs font-semibold"
                          >
                            Thêm
                          </Button>
                        </div>
                      }
                    >
                      {!contract.coTenants ||
                      contract.coTenants.length === 0 ? (
                        <div className="text-center py-6 text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-100 text-sm">
                          Chưa có thành viên ở ghép nào được đăng ký trong hợp
                          đồng này.
                        </div>
                      ) : (
                        <Table
                          columns={roommateColumns}
                          dataSource={contract.coTenants}
                          rowKey="id"
                          pagination={false}
                          size="small"
                          className="modern-table border border-gray-100 rounded-xl overflow-hidden"
                        />
                      )}
                    </Card>

                    {/* Services Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 p-2"
                      title={
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            size="large"
                            icon={<FileTextOutlined />}
                            className="bg-indigo-50 text-indigo-500"
                          />
                          <div>
                            <span className="font-extrabold text-[#0f2240] text-base block leading-tight">
                              Dịch vụ đã đăng ký
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              Bảng dịch vụ tiện ích đi kèm trong hợp đồng
                            </span>
                          </div>
                        </div>
                      }
                    >
                      {!contract.contractServices ||
                      contract.contractServices.length === 0 ? (
                        <div className="text-center py-6 text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-100 text-sm">
                          Chưa có dịch vụ nào đăng ký.
                        </div>
                      ) : (
                        <Table
                          columns={serviceColumns}
                          dataSource={contract.contractServices}
                          rowKey="id"
                          pagination={false}
                          size="small"
                          className="modern-table border border-gray-100 rounded-xl overflow-hidden"
                        />
                      )}
                    </Card>
                  </Col>

                  {/* Right Column: Room Details & Electronic Signatures & Actions */}
                  <Col xs={24} lg={8} className="flex flex-col gap-6">
                    {/* Room Profile Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 overflow-hidden"
                      cover={
                        contract.room?.images &&
                        contract.room.images.length > 0 ? (
                          <Carousel
                            autoplay
                            dots
                            className="room-carousel overflow-hidden rounded-t-3xl h-48 bg-gray-900"
                          >
                            {contract.room.images.map((img) => (
                              <div
                                key={img.id}
                                className="relative h-48 w-full"
                              >
                                <img
                                  src={getFullUrl(img.url)}
                                  alt="Phòng trọ"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </Carousel>
                        ) : (
                          <div className="h-44 bg-gradient-to-br from-indigo-500 to-violet-500 flex flex-col items-center justify-center text-white gap-2">
                            <HomeOutlined
                              style={{
                                fontSize: 40,
                              }}
                            />
                            <span className="font-black tracking-widest text-lg">
                              PHÒNG {contract.room?.roomCode}
                            </span>
                          </div>
                        )
                      }
                    >
                      <div className="p-1">
                        <Title
                          level={4}
                          className="!mb-1 !font-extrabold text-[#0f2240]"
                        >
                          Phòng {contract.room?.roomCode}
                        </Title>
                        <Text type="secondary" className="text-sm block mb-4">
                          Tầng {contract.room?.floor} | Sức chứa:{" "}
                          {contract.room?.capacity} người
                        </Text>
                        <Divider className="my-3 border-gray-100" />
                        <Descriptions
                          column={1}
                          size="small"
                          className="room-desc-premium"
                        >
                          <Descriptions.Item label="Diện tích">
                            <Text strong>
                              {contract.room?.area
                                ? `${contract.room.area} m²`
                                : "Chưa cập nhật"}
                            </Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Giá phòng chuẩn">
                            <Text strong className="text-indigo-600">
                              {formatCurrency(contract.room?.price || 0)}
                            </Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Mô tả phòng">
                            <Text className="text-xs text-gray-500 leading-relaxed block max-h-24 overflow-y-auto">
                              {contract.room?.description ||
                                "Không có mô tả chi tiết."}
                            </Text>
                          </Descriptions.Item>
                        </Descriptions>
                      </div>
                    </Card>

                    {/* Signature Status Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 p-2"
                      title={
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            size="large"
                            icon={<SafetyCertificateOutlined />}
                            className="bg-indigo-50 text-indigo-500"
                          />
                          <div>
                            <span className="font-extrabold text-[#0f2240] text-base block leading-tight">
                              Chữ ký điện tử
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              Hiện trạng ký kết hợp đồng
                            </span>
                          </div>
                        </div>
                      }
                    >
                      <div className="flex flex-col gap-4">
                        {/* Landlord signature */}
                        <div className="p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                              Đại diện Bên A (Cho Thuê)
                            </span>
                            <Tag
                              color="success"
                              className="rounded-full m-0 scale-90"
                            >
                              Đã ký
                            </Tag>
                          </div>
                          <Text strong className="text-[#0f2240] block">
                            Chủ nhà trọ
                          </Text>
                          <Text type="secondary" className="text-xs block">
                            Xác thực hệ thống tự động
                          </Text>
                        </div>

                        {/* Tenant signature */}
                        <div className="p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                              Đại diện Bên B (Thuê Nhà)
                            </span>
                            {contract.tenantSignatureUrl ? (
                              <Tag
                                color="success"
                                className="rounded-full m-0 scale-90"
                              >
                                Đã ký
                              </Tag>
                            ) : (
                              <Tag
                                color="warning"
                                className="rounded-full m-0 scale-90"
                              >
                                Chưa ký
                              </Tag>
                            )}
                          </div>
                          <Text strong className="text-[#0f2240] block">
                            {contract.tenant?.fullName}
                          </Text>

                          {contract.tenantSignatureUrl ? (
                            <div className="mt-3 bg-white p-2 border border-gray-100 rounded-xl text-center shadow-inner">
                              <img
                                src={getFullUrl(contract.tenantSignatureUrl)}
                                alt="Chữ ký khách thuê"
                                className="h-16 max-h-16 mx-auto object-contain"
                              />
                              <Text
                                type="secondary"
                                className="text-[10px] block mt-1"
                              >
                                Ký vào lúc:{" "}
                                {contract.tenantSignedAt
                                  ? formatDateTime(contract.tenantSignedAt)
                                  : "Chưa ghi nhận"}
                              </Text>
                            </div>
                          ) : (
                            <div className="mt-3 text-center">
                              <Text
                                type="secondary"
                                className="text-xs italic block mb-3"
                              >
                                Khách thuê chưa ký số hợp đồng này.
                              </Text>
                              <Button
                                type="dashed"
                                icon={<SafetyCertificateOutlined />}
                                onClick={() => setIsSignModalOpen(true)}
                                className="w-full rounded-xl text-xs font-bold border-green-300 text-green-700 hover:text-green-800 hover:border-green-400"
                              >
                                Thực hiện ký tên ngay
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>

                    {/* Metadata Card */}
                    <Card
                      bordered={false}
                      className="rounded-3xl shadow-sm border border-gray-50 p-1.5"
                    >
                      <Descriptions
                        column={1}
                        size="small"
                        className="room-desc-premium"
                      >
                        <Descriptions.Item label="Ngày bắt đầu">
                          <Text strong>
                            {dayjs(contract.startDate).format("DD/MM/YYYY")}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Ngày kết thúc">
                          <Text strong>
                            {dayjs(contract.endDate).format("DD/MM/YYYY")}
                          </Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Hạn trả tiền nhà">
                          <Text strong>
                            Ngày {contract.paymentDueDay} hàng tháng
                          </Text>
                        </Descriptions.Item>
                        {contract.maxOccupants && (
                          <Descriptions.Item label="Số người ở tối đa">
                            <Text strong>{contract.maxOccupants} người</Text>
                          </Descriptions.Item>
                        )}
                        <Descriptions.Item label="Ghi chú">
                          <Text className="text-xs text-gray-500 block max-h-20 overflow-y-auto">
                            {contract.note || "Không có ghi chú nào."}
                          </Text>
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                </Row>
              ),
            },
            {
              key: "paper",
              label: (
                <span className="font-bold px-2 py-1 flex items-center gap-2">
                  <FileTextOutlined /> Văn bản hợp đồng chính thức
                </span>
              ),
              children: (
                <div className="max-w-[850px] mx-auto bg-white border border-gray-200 rounded-3xl p-6 sm:p-12 text-[14px] leading-relaxed text-[#1a1a1a] shadow-md shadow-gray-50 overflow-x-auto my-4 contract-paper-container">
                  {/* Header */}
                  <div style={{ textAlign: "center", marginBottom: 28 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        letterSpacing: 1,
                      }}
                    >
                      CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      Độc lập - Tự do - Hạnh Phúc
                    </div>
                    <div
                      style={{ marginTop: 4, letterSpacing: 4, fontSize: 13 }}
                    >
                      --- o0o ---
                    </div>
                    <div
                      style={{
                        marginTop: 24,
                        fontWeight: 800,
                        fontSize: 22,
                        letterSpacing: 1,
                        textTransform: "uppercase",
                        color: "#0f2240",
                      }}
                    >
                      Hợp Đồng Thuê Trọ
                    </div>
                    <div style={{ marginTop: 8, color: "#555" }}>
                      Hôm nay, ngày{" "}
                      <strong>
                        {dayjs(contract.createdAt).format("DD/MM/YYYY")}
                      </strong>
                    </div>
                    <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>
                      Số hợp đồng:{" "}
                      <strong className="font-mono text-indigo-600">
                        {contract.contractNumber}
                      </strong>
                    </div>
                  </div>

                  <Divider style={{ borderColor: "#bbb", margin: "16px 0" }} />

                  {/* Bên A */}
                  <div style={{ marginBottom: 16 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        marginBottom: 6,
                        color: "#0f2240",
                      }}
                    >
                      Bên A (Bên Cho Thuê):
                    </div>
                    <div>
                      - Ông/Bà:{" "}
                      <strong>
                        {import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}
                      </strong>
                    </div>
                    <div>
                      - CCCD:{" "}
                      <strong>
                        {import.meta.env.VITE_LANDLORD_CCCD || "Chưa cập nhật"}
                      </strong>
                    </div>
                    <div>
                      - Điện thoại:{" "}
                      <strong>
                        {import.meta.env.VITE_LANDLORD_PHONE || "Chưa cập nhật"}
                      </strong>
                    </div>
                  </div>

                  {/* Bên B */}
                  <div style={{ marginBottom: 20 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        marginBottom: 6,
                        color: "#0f2240",
                      }}
                    >
                      Bên B (Bên Thuê):
                    </div>
                    <div>
                      - Ông/Bà: <strong>{contract.tenant?.fullName}</strong>
                    </div>
                    <div>
                      - Điện thoại: <strong>{contract.tenant?.phone}</strong>
                    </div>
                    <div>
                      - CCCD:{" "}
                      <strong>{contract.tenant?.idNumber || "Chưa có"}</strong>
                    </div>
                    <div>
                      - Thường trú:{" "}
                      <strong>{contract.tenant?.address || "Chưa có"}</strong>
                    </div>
                  </div>

                  <div
                    style={{
                      marginBottom: 20,
                      fontStyle: "italic",
                      color: "#444",
                    }}
                  >
                    Hợp đồng được lập ra được sự đồng ý của cả hai bên với các
                    điều khoản sau:
                  </div>

                  <Divider style={{ borderColor: "#eee", margin: "12px 0" }} />

                  {/* ĐIỀU 1 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 1: Thông Tin Thuê Và Mục Đích Thuê
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p>
                        - Bên A đồng ý cho Bên B thuê{" "}
                        <strong>Phòng {contract.room?.roomCode}</strong> tại nhà
                        trọ.
                      </p>
                      <p>
                        - Mục đích thuê: Để ở đúng theo quy định pháp luật Việt
                        Nam.
                      </p>
                      <p>
                        - Tài sản bàn giao cho Bên B: Bàn giao toàn bộ trang
                        thiết bị cơ bản đi kèm phòng.
                      </p>
                    </div>
                  </div>

                  {/* ĐIỀU 2 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 2: Thời Hạn Hợp Đồng
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p>
                        - Được tính từ ngày{" "}
                        <strong>
                          {dayjs(contract.startDate).format("DD/MM/YYYY")}
                        </strong>{" "}
                        đến ngày{" "}
                        <strong>
                          {dayjs(contract.endDate).format("DD/MM/YYYY")}
                        </strong>
                        .
                      </p>
                      <p>
                        - Trước thời hạn kết thúc hợp đồng 30 ngày nếu 2 bên
                        không có thỏa thuận khác, hợp đồng sẽ tiếp tục gia hạn
                        thêm {contract.durationMonths} tháng.
                      </p>
                    </div>
                  </div>

                  {/* ĐIỀU 3 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 3: Tiền Đặt Cọc
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p>
                        - Tổng tiền Bên B đặt cọc cho Bên A là:{" "}
                        <strong>
                          {formatCurrency(contract.depositAmount)}
                        </strong>
                        .
                      </p>
                      <p>
                        - Tiền đặt cọc không được dùng làm thay thế tiền thuê
                        nhà hàng tháng.
                      </p>
                      <p>
                        - Điều kiện hoàn trả cọc cho Bên B: Hết thời hạn hợp
                        đồng, thanh toán đầy đủ các khoản tiền phòng dịch vụ và
                        phải báo trước ít nhất 30 ngày.
                      </p>
                    </div>
                  </div>

                  {/* ĐIỀU 4 - Bảng giá */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 4: Đơn Giá Cho Thuê
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p className="mb-2">
                        - Các đơn giá áp dụng cho Bên B trong suốt thời hạn hợp
                        đồng gồm:
                      </p>
                      <div className="overflow-x-auto mb-3 border border-gray-200 rounded-xl">
                        <table className="w-full border-collapse text-xs sm:text-sm">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              <th className="p-3 text-left font-bold text-[#0f2240]">
                                Khoản mục
                              </th>
                              <th className="p-3 text-right font-bold text-[#0f2240]">
                                Đơn giá
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            <tr className="bg-white">
                              <td className="p-3 text-gray-700">
                                Tiền thuê phòng
                              </td>
                              <td className="p-3 text-right font-bold text-[#0f2240]">
                                {formatCurrency(contract.monthlyRent)}/tháng
                              </td>
                            </tr>
                            {contract.contractServices?.map((cs, i) => (
                              <tr
                                key={cs.id}
                                className={
                                  i % 2 === 0 ? "bg-gray-50/50" : "bg-white"
                                }
                              >
                                <td className="p-3 text-gray-700">
                                  Tiền {cs.serviceName.toLowerCase()}
                                </td>
                                <td className="p-3 text-right font-bold text-[#0f2240]">
                                  {formatCurrency(cs.unitPrice)}/{cs.unit}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* ĐIỀU 5 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 5: Phương Thức Thanh Toán
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p>
                        - Tiền thuê phòng và tiền điện nước được thu mỗi tháng
                        một lần vào ngày{" "}
                        <strong>{contract.paymentDueDay}</strong> hàng tháng.
                      </p>
                      <p>
                        - Hình thức thu: Tiền mặt hoặc chuyển khoản ngân hàng.
                      </p>
                    </div>
                  </div>

                  {/* ĐIỀU 6 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 6: Quy Định Với Bên Thuê
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <ol style={{ paddingLeft: 16 }}>
                        {RULES.map((rule, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>
                            {rule}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* ĐIỀU 7 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 7: Chấm Dứt Hợp Đồng
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <ol style={{ paddingLeft: 16 }}>
                        {TERMINATION_RULES.map((rule, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>
                            {rule}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* ĐIỀU 8 */}
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 8: Thỏa Thuận Khác
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p className="italic text-gray-500">
                        {contract.terms ||
                          "(Không có thỏa thuận bổ sung nào khác)"}
                      </p>
                    </div>
                  </div>

                  {/* ĐIỀU 9 */}
                  <div style={{ marginBottom: 28 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: 13,
                        marginBottom: 8,
                        color: "#0f2240",
                        borderLeft: "3px solid #c9a84c",
                        paddingLeft: 10,
                      }}
                    >
                      Điều 9: Điều Khoản Chung
                    </div>
                    <div style={{ paddingLeft: 10 }}>
                      <p>
                        - Hợp đồng này được lập thành 02 bản có giá trị pháp lý
                        như nhau, mỗi bên giữ 01 bản.
                      </p>
                      <p>
                        - Các bên cam kết thực hiện đúng mọi điều khoản đã thỏa
                        thuận.
                      </p>
                    </div>
                  </div>

                  <Divider
                    style={{ borderColor: "#bbb", margin: "24px 0 32px" }}
                  />

                  {/* Signature row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 text-center pt-4">
                    {/* Bên A */}
                    <div className="flex flex-col items-center">
                      <div className="font-bold text-base mb-1">
                        Bên Cho Thuê Ký Tên
                      </div>
                      <div className="text-xs text-gray-400 mb-12">
                        (Ký, ghi rõ họ tên)
                      </div>
                      <div className="font-bold text-[#0f2240] mt-auto">
                        {import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}
                      </div>
                    </div>

                    {/* Bên B */}
                    <div className="flex flex-col items-center">
                      <div className="font-bold text-base mb-1">
                        Bên Thuê Ký Tên
                      </div>
                      <div className="text-xs text-gray-400 mb-4">
                        (Ký, ghi rõ họ tên)
                      </div>
                      {contract.tenantSignatureUrl ? (
                        <img
                          src={getFullUrl(contract.tenantSignatureUrl)}
                          alt="Chữ ký bên thuê"
                          className="h-16 max-w-full object-contain mx-auto my-2 border border-gray-100 rounded-lg p-1 bg-gray-50/50"
                        />
                      ) : (
                        <div className="h-16 flex items-center justify-center text-xs text-gray-400 italic">
                          (Chưa ký tên)
                        </div>
                      )}
                      <div className="font-bold text-[#0f2240] mt-auto">
                        {contract.tenant?.fullName}
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
          ]}
        />

        {/* PRINT ONLY LAYOUT (Invisible in normal browser view, matches standard contract document) */}
        <div className="print-only-block hidden">
          <div className="max-w-[800px] mx-auto text-[14px] leading-relaxed text-black">
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: 1 }}>
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>
                Độc lập - Tự do - Hạnh Phúc
              </div>
              <div style={{ marginTop: 4, letterSpacing: 4, fontSize: 14 }}>
                --- o0o ---
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                Hợp Đồng Thuê Trọ
              </div>
              <div style={{ marginTop: 8 }}>
                Hôm nay, ngày{" "}
                <strong>
                  {dayjs(contract.createdAt).format("DD/MM/YYYY")}
                </strong>
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                Số hợp đồng: <strong>{contract.contractNumber}</strong>
              </div>
            </div>

            <Divider style={{ borderColor: "#000", margin: "16px 0" }} />

            {/* Bên A */}
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                Bên A (Bên Cho Thuê):
              </div>
              <div>
                - Ông/Bà:{" "}
                <strong>
                  {import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}
                </strong>
              </div>
              <div>
                - CCCD:{" "}
                <strong>
                  {import.meta.env.VITE_LANDLORD_CCCD || "Chưa cập nhật"}
                </strong>
              </div>
              <div>
                - Điện thoại:{" "}
                <strong>
                  {import.meta.env.VITE_LANDLORD_PHONE || "Chưa cập nhật"}
                </strong>
              </div>
            </div>

            {/* Bên B */}
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                Bên B (Bên Thuê):
              </div>
              <div>
                - Ông/Bà: <strong>{contract.tenant?.fullName}</strong>
              </div>
              <div>
                - Điện thoại: <strong>{contract.tenant?.phone}</strong>
              </div>
              <div>
                - CCCD:{" "}
                <strong>{contract.tenant?.idNumber || "Chưa có"}</strong>
              </div>
              <div>
                - Thường trú:{" "}
                <strong>
                  {contract.tenant?.permanentAddress ||
                    contract.tenant?.address ||
                    "Chưa có"}
                </strong>
              </div>
            </div>

            <div style={{ marginBottom: 20, fontStyle: "italic" }}>
              Hợp đồng được lập ra được sự đồng ý của cả hai bên với các điều
              khoản sau:
            </div>

            <Divider style={{ borderColor: "#000", margin: "12px 0" }} />

            {/* ĐIỀU 1 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 1: Thông Tin Thuê Và Mục Đích Thuê
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p>
                  - Bên A đồng ý cho Bên B thuê{" "}
                  <strong>Phòng {contract.room?.roomCode}</strong> tại nhà trọ.
                </p>
                <p>
                  - Mục đích thuê: Để ở đúng theo quy định pháp luật Việt Nam.
                </p>
                <p>
                  - Tài sản bàn giao cho Bên B: Bàn giao toàn bộ trang thiết bị
                  cơ bản đi kèm phòng.
                </p>
              </div>
            </div>

            {/* ĐIỀU 2 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 2: Thời Hạn Hợp Đồng
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p>
                  - Được tính từ ngày{" "}
                  <strong>
                    {dayjs(contract.startDate).format("DD/MM/YYYY")}
                  </strong>{" "}
                  đến ngày{" "}
                  <strong>
                    {dayjs(contract.endDate).format("DD/MM/YYYY")}
                  </strong>
                  .
                </p>
                <p>
                  - Trước thời hạn kết thúc hợp đồng 30 ngày nếu 2 bên không có
                  thỏa thuận khác, hợp đồng sẽ tiếp tục gia hạn thêm{" "}
                  {contract.durationMonths} tháng.
                </p>
              </div>
            </div>

            {/* ĐIỀU 3 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 3: Tiền Đặt Cọc
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p>
                  - Tổng tiền Bên B đặt cọc cho Bên A là:{" "}
                  <strong>{formatCurrency(contract.depositAmount)}</strong>.
                </p>
                <p>
                  - Tiền đặt cọc không được dùng làm thay thế tiền thuê nhà hàng
                  tháng.
                </p>
                <p>
                  - Điều kiện hoàn trả cọc cho Bên B: Hết thời hạn hợp đồng,
                  thanh toán đầy đủ các khoản tiền phòng dịch vụ và phải báo
                  trước ít nhất 30 ngày.
                </p>
              </div>
            </div>

            {/* ĐIỀU 4 - Bảng giá */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 4: Đơn Giá Cho Thuê
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p className="mb-2">
                  - Các đơn giá áp dụng cho Bên B trong suốt thời hạn hợp đồng
                  gồm:
                </p>
                <table className="w-full border-collapse text-[13px] border border-black mb-3">
                  <thead>
                    <tr className="bg-gray-100 border-b border-black">
                      <th className="p-2 text-left font-bold border-r border-black">
                        Khoản mục
                      </th>
                      <th className="p-2 text-right font-bold">Đơn giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-black">
                      <td className="p-2 border-r border-black">
                        Tiền thuê phòng
                      </td>
                      <td className="p-2 text-right font-bold">
                        {formatCurrency(contract.monthlyRent)}/tháng
                      </td>
                    </tr>
                    {contract.contractServices?.map((cs) => (
                      <tr
                        key={cs.id}
                        className="border-b border-black last:border-b-0"
                      >
                        <td className="p-2 border-r border-black">
                          Tiền {cs.serviceName.toLowerCase()}
                        </td>
                        <td className="p-2 text-right font-bold">
                          {formatCurrency(cs.unitPrice)}/{cs.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ĐIỀU 5 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 5: Phương Thức Thanh Toán
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p>
                  - Tiền thuê phòng và tiền điện nước được thu mỗi tháng một lần
                  vào ngày <strong>{contract.paymentDueDay}</strong> hàng tháng.
                </p>
                <p>- Hình thức thu: Tiền mặt hoặc chuyển khoản ngân hàng.</p>
              </div>
            </div>

            {/* ĐIỀU 6 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 6: Quy Định Với Bên Thuê
              </div>
              <div style={{ paddingLeft: 10 }}>
                <ol style={{ paddingLeft: 16 }}>
                  {RULES.map((rule, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>
                      {rule}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* ĐIỀU 7 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 7: Chấm Dứt Hợp Đồng
              </div>
              <div style={{ paddingLeft: 10 }}>
                <ol style={{ paddingLeft: 16 }}>
                  {TERMINATION_RULES.map((rule, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>
                      {rule}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* ĐIỀU 8 */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 8: Thỏa Thuận Khác
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p style={{ fontStyle: "italic" }}>
                  {contract.terms || "(Không có thỏa thuận bổ sung nào khác)"}
                </p>
              </div>
            </div>

            {/* ĐIỀU 9 */}
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: 13,
                  marginBottom: 8,
                  borderLeft: "3px solid #000",
                  paddingLeft: 10,
                }}
              >
                Điều 9: Điều Khoản Chung
              </div>
              <div style={{ paddingLeft: 10 }}>
                <p>
                  - Hợp đồng này được lập thành 02 bản có giá trị pháp lý như
                  nhau, mỗi bên giữ 01 bản.
                </p>
                <p>
                  - Các bên cam kết thực hiện đúng mọi điều khoản đã thỏa thuận.
                </p>
              </div>
            </div>

            <Divider style={{ borderColor: "#000", margin: "24px 0 32px" }} />

            {/* Signature row */}
            <div className="grid grid-cols-2 gap-8 text-center pt-4">
              {/* Bên A */}
              <div className="flex flex-col items-center">
                <div className="font-bold text-base mb-1">
                  Bên Cho Thuê Ký Tên
                </div>
                <div className="text-xs text-gray-500 mb-12">
                  (Ký, ghi rõ họ tên)
                </div>
                <div className="font-bold text-black mt-auto">
                  {import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}
                </div>
              </div>

              {/* Bên B */}
              <div className="flex flex-col items-center">
                <div className="font-bold text-base mb-1">Bên Thuê Ký Tên</div>
                <div className="text-xs text-gray-500 mb-4">
                  (Ký, ghi rõ họ tên)
                </div>
                {contract.tenantSignatureUrl ? (
                  <img
                    src={getFullUrl(contract.tenantSignatureUrl)}
                    alt="Chữ ký bên thuê"
                    className="h-16 max-w-full object-contain mx-auto my-2 border border-gray-100 rounded-lg p-1 bg-white"
                  />
                ) : (
                  <div className="h-16 flex items-center justify-center text-xs text-gray-500 italic">
                    (Chưa ký tên)
                  </div>
                )}
                <div className="font-bold text-black mt-auto">
                  {contract.tenant?.fullName}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: ADD CO-TENANT */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-[#0f2240] font-extrabold text-lg border-b border-gray-100 pb-3">
            <UserAddOutlined className="text-indigo-600" />
            <span>Thêm Thành Viên Ở Ghép</span>
          </div>
        }
        open={isCoTenantModalOpen}
        onCancel={() => setIsCoTenantModalOpen(false)}
        footer={null}
        width={600}
        className="custom-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddCoTenant}
          className="mt-4"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="fullName"
                label="Họ và tên thành viên"
                rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
              >
                <Input placeholder="Nguyễn Văn A" className="rounded-xl h-11" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại" },
                  {
                    pattern: /^[0-9]{10}$/,
                    message: "Số điện thoại không hợp lệ (10 số)",
                  },
                ]}
              >
                <Input placeholder="0987654321" className="rounded-xl h-11" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="idNumber"
                label="Số CCCD / Hộ chiếu"
                rules={[
                  { required: true, message: "Vui lòng nhập số CCCD" },
                  {
                    pattern: /^[0-9]{12}$/,
                    message: "Số CCCD phải bao gồm 12 số",
                  },
                ]}
              >
                <Input placeholder="037123456789" className="rounded-xl h-11" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="dateOfBirth" label="Ngày sinh">
                <DatePicker
                  placeholder="Chọn ngày sinh"
                  format="DD/MM/YYYY"
                  className="w-full rounded-xl h-11"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="gender" label="Giới tính">
                <Select
                  placeholder="Chọn giới tính"
                  className="rounded-xl h-11 custom-select"
                >
                  <Select.Option value="MALE">Nam</Select.Option>
                  <Select.Option value="FEMALE">Nữ</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="note" label="Ghi chú thêm">
                <Input
                  placeholder="Ví dụ: Bạn cùng lớp, em trai..."
                  className="rounded-xl h-11"
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
            <Button
              onClick={() => setIsCoTenantModalOpen(false)}
              className="rounded-xl px-5 h-11 font-semibold"
            >
              Hủy bỏ
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={addCoTenantMutation.isPending}
              className="rounded-xl bg-indigo-600 hover:!bg-indigo-700 border-none px-6 h-11 font-bold text-white shadow-md shadow-indigo-100"
            >
              Lưu thành viên
            </Button>
          </div>
        </Form>
      </Modal>

      {/* MODAL: SIGN CONTRACT */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-[#0f2240] font-extrabold text-lg border-b border-gray-100 pb-3">
            <SafetyCertificateOutlined className="text-green-600" />
            <span>Ký Tên Điện Tử - Khách Thuê</span>
          </div>
        }
        open={isSignModalOpen}
        onCancel={() => setIsSignModalOpen(false)}
        footer={null}
        width={650}
        destroyOnClose
      >
        <div className="mt-4">
          <Text type="secondary" className="block mb-4 text-xs sm:text-sm">
            Ký trực tiếp bằng cách vẽ chữ ký của bạn lên ô bảng vẽ dưới đây. Chữ
            ký này sẽ được nhúng vào hợp đồng chính thức.
          </Text>

          <SignaturePad onSave={handleSignatureSave} />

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
              onClick={() => setIsSignModalOpen(false)}
              className="rounded-xl px-5 h-11 font-semibold"
            >
              Hủy bỏ
            </Button>
            <Button
              type="primary"
              disabled={!signatureImage}
              loading={signContractMutation.isPending}
              onClick={handleConfirmSignature}
              className={`rounded-xl px-6 h-11 font-bold shadow-md ${signatureImage ? "bg-green-600 hover:!bg-green-700 border-none text-white" : ""}`}
            >
              Hoàn tất & Ký hợp đồng
            </Button>
          </div>
        </div>
      </Modal>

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
