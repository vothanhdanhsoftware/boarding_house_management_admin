import React, { useState } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Card,
  Typography,
  Row,
  Col,
  Select,
  DatePicker,
  Dropdown,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  PlusOutlined,
  FileTextOutlined,
  EyeOutlined,
  CalendarOutlined,
  UserOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { contractApi } from "../../api/contract.api";
import { roomApi } from "../../api/room.api";
import { formatCurrency } from "../../utils/helper";
import dayjs from "dayjs";
import { ContractStatus, type Contract } from "../../types/contract";
import { Pagination } from "../../components/Pagination/Pagination";
import { useDebounce } from "../../hooks/useDebounce";
import { tenantApi } from "../../api/tenant.api";
import { formatDateTime } from "../../utils/dataFormat";
import { SearchInput } from "../../components/common/SearchInput";
import { useIsMobile } from "../../hooks/useIsMobile";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export const ContractPage: React.FC = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();

  const confirmMutation = useMutation({
    mutationFn: (id: number) => contractApi.confirmContract(id),
    onSuccess: () => {
      message.success("Kích hoạt hợp đồng thành công");
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: () => {
      message.error("Có lỗi xảy ra khi kích hoạt hợp đồng");
    },
  });

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebounce(searchText, 500);

  const [filters, setFilters] = useState({
    status: undefined as ContractStatus | undefined,
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
    roomId: undefined as number | undefined,
    tenantId: undefined as number | undefined,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // ROOM
  const { data: rooms = [] } = useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const res = await roomApi.getRooms();
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // TENANT
  const { data: tenants = [] } = useQuery({
    queryKey: ["tenants"],
    queryFn: async () => {
      const res = await tenantApi.getTenants();
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // CONTRACT
  const { data: contractData } = useQuery({
    queryKey: [
      "contracts",
      pagination.current,
      pagination.pageSize,
      debouncedSearchText,
      filters.roomId,
      filters.tenantId,
      filters.status,
      filters.dateRange?.[0]?.format("YYYY-MM-DD"),
      filters.dateRange?.[1]?.format("YYYY-MM-DD"),
    ],
    queryFn: async () => {
      const res = await contractApi.getContracts({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearchText,
        status: filters.status,
        roomId: filters.roomId,
        tenantId: filters.tenantId,
        fromDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        toDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const contracts = contractData?.data || [];
  const total = contractData?.total || 0;

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    setSearchText("");
    setFilters({
      status: undefined,
      dateRange: null,
      roomId: undefined,
      tenantId: undefined,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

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
        text: "Tất cả trạng thái",
      }
    );
  };

  const getStatusTag = (status: string) => {
    const config = getStatusConfig(status);
    return (
      <Tag
        color={config.color}
        icon={config.icon}
        className="rounded-full px-3 font-medium"
      >
        {config.text}
      </Tag>
    );
  };

  const columns: ColumnsType<Contract> = [
    {
      title: "Mã hợp đồng",
      dataIndex: "contractNumber",
      key: "contractNumber",
      width: 210,
      fixed: isMobile ? undefined : ("left" as const),
      render: (text: string) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 shadow-sm">
            <FileTextOutlined />
          </div>
          <Text
            strong
            copyable
            className="text-indigo-700 font-mono tracking-tight"
          >
            {text}
          </Text>
        </div>
      ),
    },
    {
      title: "Phòng",
      dataIndex: ["room", "roomCode"],
      width: 100,
      key: "room",
      render: (text: string) => (
        <Space>
          <HomeOutlined className="text-gray-400" />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: "Khách thuê",
      dataIndex: ["tenant", "fullName"],
      key: "tenant",
      width: 150,
      render: (text: string) => (
        <Space>
          <UserOutlined className="text-gray-400" />
          <Text>{text}</Text>
        </Space>
      ),
    },
    {
      title: "Thời hạn",
      key: "duration",
      width: 150,
      render: (_: string, record: Contract) => (
        <div className="flex flex-col">
          <Text className="text-[13px]">
            <CalendarOutlined className="mr-1.5 text-gray-400" />
            {dayjs(record.startDate).format("DD/MM/YYYY")}
          </Text>
          <Text type="secondary" className="text-[12px] italic">
            đến {dayjs(record.endDate).format("DD/MM/YYYY")}
          </Text>
        </div>
      ),
    },
    {
      title: "Tiền cọc",
      dataIndex: "depositAmount",
      key: "depositAmount",
      width: 150,
      render: (val: number) => (
        <Text strong className="text-orange-600">
          {formatCurrency(val)}
        </Text>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 200,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: "Người tạo",
      dataIndex: ["creator", "username"],
      key: "creator",
      width: 200,
      render: (text: string) => (
        <Space>
          <UserOutlined className="text-gray-400" />
          <Text>{text}</Text>
        </Space>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (createdAt) => (
        <Space>
          <CalendarOutlined className="text-gray-400" />
          <Text>{formatDateTime(createdAt)}</Text>
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 120,
      fixed: isMobile ? undefined : ("right" as const),
      align: "center" as const,
      render: (_: string, record: Contract) => {
        const items = [
          {
            key: "detail",
            label: "Xem chi tiết",
            icon: <EyeOutlined className="text-indigo-500" />,
            onClick: () => {},
          },
        ];

        if (record.status === ContractStatus.PENDING) {
          items.push({
            key: "confirm",
            label: "Kích hoạt hợp đồng",
            icon: <CheckCircleOutlined className="text-green-500" />,
            onClick: () => {
              confirmMutation.mutate(record.id);
            },
          });
        }

        return (
          <Dropdown
            menu={{ items }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Button
              type="text"
              icon={
                <MoreOutlined
                  style={{ fontSize: 20 }}
                  className="text-gray-600 hover:text-indigo-600 transition-colors"
                />
              }
              className="hover:bg-indigo-50/80 rounded-xl"
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-full">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="flex-1">
            <Title
              level={1}
              className="!mb-2 !text-2xl sm:!text-3xl !font-black text-[#0f2240]"
            >
              Hợp Đồng Thuê Nhà
            </Title>
            <Text className="text-gray-500 text-sm sm:text-lg">
              Quản lý danh sách, theo dõi trạng thái và thời hạn các hợp đồng
              trong hệ thống.
            </Text>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={() => navigate("/admin/contracts/create")}
            className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-10 rounded-2xl bg-[#0f2240] hover:!bg-[#1a3a6b] border-none shadow-xl shadow-indigo-100 flex items-center justify-center font-bold text-base sm:text-lg"
          >
            Tạo hợp đồng mới
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            {
              label: "Tổng số hợp đồng",
              value: pagination.total,
              icon: <FileTextOutlined />,
              color: "indigo",
            },
            {
              label: "Đang hiệu lực",
              value: contracts.filter((c) => c.status === ContractStatus.ACTIVE)
                .length,
              icon: <CheckCircleOutlined />,
              color: "green",
            },
            {
              label: "Chờ ký tên",
              value: contracts.filter(
                (c) => c.status === ContractStatus.PENDING,
              ).length,
              icon: <ClockCircleOutlined />,
              color: "orange",
            },
            {
              label: "Cần xử lý",
              value: 0,
              icon: <ExclamationCircleOutlined />,
              color: "rose",
            },
          ].map((stat, i) => (
            <Card
              key={i}
              bordered={false}
              className="rounded-3xl shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-5">
                <div
                  className={`w-14 h-14 rounded-2xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-500 text-2xl group-hover:scale-110 transition-transform`}
                >
                  {stat.icon}
                </div>
                <div>
                  <Text className="text-gray-400 font-medium block">
                    {stat.label}
                  </Text>
                  <Title level={2} className="!m-0 !font-black">
                    {stat.value}
                  </Title>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Content Section */}
        <Card
          bordered={false}
          className="rounded-3xl shadow-sm overflow-hidden p-2"
        >
          <div className="flex flex-col gap-6 mb-8 px-2">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <SearchInput value={searchText} onChange={handleSearch} />
              <div className="flex gap-2 shrink-0">
                <Button
                  icon={<FilterOutlined />}
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  type={showAdvancedFilters ? "primary" : "default"}
                  className={`flex-1 sm:flex-none h-12 px-4 sm:px-6 rounded-2xl font-medium transition-all ${
                    showAdvancedFilters
                      ? "shadow-md shadow-indigo-200"
                      : "border-gray-200"
                  }`}
                >
                  Bộ lọc nâng cao
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleResetFilters}
                  className="h-12 px-4 sm:px-6 rounded-2xl font-medium border-gray-200"
                >
                  <span className="hidden sm:inline">Làm mới</span>
                </Button>
              </div>
            </div>

            {showAdvancedFilters && (
              <div className="p-6 bg-gray-50/50 rounded-3xl border border-gray-100/50 animate-in fade-in slide-in-from-top-4 duration-300">
                <Row gutter={[24, 24]}>
                  <Col xs={24} sm={12} md={8} lg={6}>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 tracking-wider">
                      Trạng thái
                    </p>
                    <Select
                      className="w-full h-12 rounded-2xl"
                      placeholder="Chọn trạng thái"
                      value={filters.status}
                      onChange={(val) => {
                        setFilters({ ...filters, status: val });
                        setPagination((prev) => ({ ...prev, current: 1 }));
                      }}
                      allowClear
                    >
                      {Object.values(ContractStatus).map((s) => {
                        const { color, icon, text } = getStatusConfig(s);
                        return (
                          <Select.Option key={s} value={s}>
                            <Tag color={color} icon={icon}>
                              {text}
                            </Tag>
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Col>
                  <Col xs={24} sm={12} md={8} lg={6}>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 tracking-wider">
                      Khách thuê
                    </p>
                    <Select
                      showSearch
                      className="w-full h-12 rounded-2xl"
                      placeholder="Chọn khách thuê"
                      optionFilterProp="children"
                      value={filters.tenantId}
                      onChange={(val) => {
                        setFilters({ ...filters, tenantId: val });
                        setPagination((prev) => ({ ...prev, current: 1 }));
                      }}
                      allowClear
                    >
                      {tenants.map((t) => (
                        <Select.Option key={t.id} value={t.id}>
                          {t.fullName}
                        </Select.Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={24} sm={12} md={8} lg={6}>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 tracking-wider">
                      Phòng
                    </p>
                    <Select
                      showSearch
                      className="w-full h-12 rounded-2xl"
                      placeholder="Chọn phòng"
                      optionFilterProp="children"
                      value={filters.roomId}
                      onChange={(val) => {
                        setFilters({ ...filters, roomId: val });
                        setPagination((prev) => ({ ...prev, current: 1 }));
                      }}
                      allowClear
                    >
                      {rooms.map((r) => (
                        <Select.Option key={r.id} value={r.id}>
                          {r.roomCode} - {r.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={24} sm={24} md={8} lg={6}>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 tracking-wider">
                      Khoảng ngày bắt đầu
                    </p>
                    <RangePicker
                      className="w-full h-12 rounded-2xl border-gray-100"
                      placeholder={["Từ ngày", "Đến ngày"]}
                      value={filters.dateRange}
                      onChange={(val) => {
                        setFilters({ ...filters, dateRange: val });
                        setPagination((prev) => ({ ...prev, current: 1 }));
                      }}
                    />
                  </Col>
                </Row>
              </div>
            )}
          </div>

          <Table
            columns={columns}
            dataSource={contracts}
            rowKey="id"
            className="modern-table"
            scroll={{ x: 1000 }}
            pagination={false}
          />
          <Pagination
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onChange={({ page, limit }) => {
              setPagination((prev) => ({
                ...prev,
                current: page,
                pageSize: limit,
              }));
            }}
          />
        </Card>
      </div>

      <style>{`
        .modern-table .ant-table-thead > tr > th {
          background: #f9fafb;
          color: #6b7280;
          font-weight: 700;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 20px 16px;
          border-bottom: 2px solid #f3f4f6;
        }
        .modern-table .ant-table-tbody > tr > td {
          padding: 20px 16px;
          border-bottom: 1px solid #f9fafb;
        }
        .modern-table .ant-table-row:hover > td {
          background: #fcfcfd !important;
        }
        .ant-pagination-item-active {
          border-radius: 10px;
          border-color: #0f2240;
        }
        .ant-pagination-item-active a {
          color: #0f2240;
        }
      `}</style>
    </div>
  );
};
