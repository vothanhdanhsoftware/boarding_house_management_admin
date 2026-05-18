import { useState } from "react";
import { HistoryOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import type { ColumnsType } from "antd/es/table";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Select,
  Table,
  Tag,
  Typography,
  Tooltip,
} from "antd";
import { auditLogApi } from "../../api/auditLog.api";
import {
  type AuditLog,
  AuditLogModule,
  AuditLogType,
} from "../../types/auditLog";
import { formatDateTime } from "../../utils/dataFormat";
import { useDebounce } from "../../hooks/useDebounce";
import { Pagination } from "../../components/Pagination/Pagination";
import { SearchInput } from "../../components/common/SearchInput";
import { AdvancedFilterButton } from "../../components/common/AdvancedFilterButton";
import { ResetButton } from "../../components/common/ResetButton";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const ModuleLabel: Record<AuditLogModule, string> = {
  [AuditLogModule.USER]: "Người dùng",
  [AuditLogModule.STAFF]: "Nhân viên",
  [AuditLogModule.TENANT]: "Khách thuê",
  [AuditLogModule.ROOM]: "Phòng",
  [AuditLogModule.ROOM_SERVICE]: "Dịch vụ phòng",
  [AuditLogModule.CONTRACT]: "Hợp đồng",
  [AuditLogModule.INVOICE]: "Hóa đơn",
  [AuditLogModule.SERVICE]: "Dịch vụ",
  [AuditLogModule.TRANSACTION]: "Giao dịch",
  [AuditLogModule.BOARDING_HOUSE]: "Nhà trọ",
};

const TypeLabel: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "Thêm mới",
  [AuditLogType.UPDATE]: "Cập nhật",
  [AuditLogType.DELETE]: "Xóa",
  [AuditLogType.LOGIN]: "Đăng nhập",
  [AuditLogType.LOGOUT]: "Đăng xuất",
  [AuditLogType.CHANGE_STATUS]: "Đổi trạng thái",
  [AuditLogType.PAYMENT]: "Thanh toán",
  [AuditLogType.TEXT]: "Ghi chú",
};

const TypeColor: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "green",
  [AuditLogType.UPDATE]: "blue",
  [AuditLogType.DELETE]: "red",
  [AuditLogType.LOGIN]: "cyan",
  [AuditLogType.LOGOUT]: "volcano",
  [AuditLogType.CHANGE_STATUS]: "purple",
  [AuditLogType.PAYMENT]: "gold",
  [AuditLogType.TEXT]: "default",
};

export const ActivityLogPage: React.FC = () => {
  const [filters, setFilters] = useState({
    search: "",
    module: undefined as AuditLogModule | undefined,
    type: undefined as AuditLogType | undefined,
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  });
  const debounceSearch = useDebounce(filters.search, 500);

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Chuẩn React 18: Đặt lại trang 1 trực tiếp khi các bộ lọc thay đổi trong lúc render
  const [prevSearch, setPrevSearch] = useState(debounceSearch);
  const [prevModule, setPrevModule] = useState(filters.module);
  const [prevType, setPrevType] = useState(filters.type);
  const [prevDateRange, setPrevDateRange] = useState(filters.dateRange);

  if (
    debounceSearch !== prevSearch ||
    filters.module !== prevModule ||
    filters.type !== prevType ||
    filters.dateRange !== prevDateRange
  ) {
    setPrevSearch(debounceSearch);
    setPrevModule(filters.module);
    setPrevType(filters.type);
    setPrevDateRange(filters.dateRange);
    if (pagination.current !== 1) {
      setPagination((prev) => ({ ...prev, current: 1 }));
    }
  }

  // Sử dụng React Query quản lý tự động việc tải dữ liệu và trạng thái loading
  const { data: auditLogResponse, isFetching: loading } = useQuery({
    queryKey: [
      "auditLogs",
      pagination.current,
      pagination.pageSize,
      debounceSearch,
      filters.module,
      filters.type,
      filters.dateRange?.[0]?.toISOString(),
      filters.dateRange?.[1]?.toISOString(),
    ],
    queryFn: async () => {
      const res = await auditLogApi.getAuditLogs({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debounceSearch,
        module: filters.module,
        type: filters.type,
        startDate: filters.dateRange?.[0]?.toISOString(),
        endDate: filters.dateRange?.[1]?.toISOString(),
      });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const data = auditLogResponse?.data || [];
  const total = auditLogResponse?.total || 0;

  const handleResetFilters = () => {
    setFilters({
      search: "",
      module: undefined,
      type: undefined,
      dateRange: null,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const columns: ColumnsType<AuditLog> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      render: (_, __, index) =>
        total - (pagination.current - 1) * pagination.pageSize - index,
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date) => <Text>{formatDateTime(date)}</Text>,
    },
    {
      title: "Người thực hiện",
      dataIndex: "user",
      key: "user",
      width: 150,
      render: (user) => <Text strong>{user?.username || "N/A"}</Text>,
    },
    {
      title: "Hành động",
      dataIndex: "type",
      key: "type",
      width: 130,
      render: (type: AuditLogType) => (
        <Tag color={TypeColor[type]} style={{ borderRadius: "6px" }}>
          {TypeLabel[type] || type}
        </Tag>
      ),
    },
    {
      title: "Phân mục",
      dataIndex: "module",
      key: "module",
      width: 130,
      render: (module: AuditLogModule) => (
        <Tag color="cyan" style={{ borderRadius: "6px" }}>
          {ModuleLabel[module] || module}
        </Tag>
      ),
    },
    {
      title: "Nội dung",
      dataIndex: "message",
      key: "message",
      render: (message) => <Text italic>{message}</Text>,
    },
    {
      title: "Chi tiết",
      key: "details",
      width: 100,
      align: "center",
      render: () => (
        <Tooltip title="Xem chi tiết (Tính năng đang phát triển)">
          <Button type="text" icon={<HistoryOutlined />} disabled />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="p-2 sm:p-6 lg:p-8 min-h-full">
      <Card className="mb-6 shadow-sm border-0 rounded-3xl p-2 sm:p-4 bg-white">
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <SearchInput
                  placeholder="Tìm kiếm nội dung lịch sử..."
                  value={filters.search}
                  width="100%"
                  onChange={(value) =>
                    setFilters({ ...filters, search: value })
                  }
                />
              </div>
              <AdvancedFilterButton
                showAdvancedFilters={showAdvancedFilters}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              />
              <ResetButton onClick={handleResetFilters} />
            </div>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1 mt-2 sm:mt-0">
                  Phân mục (Module)
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl"
                  placeholder="Tất cả module"
                  value={filters.module}
                  onChange={(val) => setFilters({ ...filters, module: val })}
                  allowClear
                >
                  {Object.entries(ModuleLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1 mt-2 sm:mt-0">
                  Loại hành động
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl"
                  placeholder="Tất cả loại"
                  value={filters.type}
                  onChange={(val) => setFilters({ ...filters, type: val })}
                  allowClear
                >
                  {Object.entries(TypeLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1 mt-2 sm:mt-0">
                  Khoảng thời gian
                </p>
                <RangePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-200"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.dateRange}
                  onChange={(val) =>
                    setFilters({
                      ...filters,
                      dateRange: val as [dayjs.Dayjs, dayjs.Dayjs] | null,
                    })
                  }
                />
              </Col>
            </>
          )}
        </Row>
      </Card>

      <Card
        className="shadow-sm border-0 rounded-3xl overflow-hidden bg-white"
        title={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 py-3">
            <Title
              level={4}
              className="m-0 font-sans italic text-slate-800 text-lg sm:text-xl font-bold"
            >
              Nhật ký hoạt động hệ thống
            </Title>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={total}
          onChange={({ page, limit }) => {
            setPagination({
              current: page,
              pageSize: limit,
            });
          }}
        />
      </Card>
    </div>
  );
};
