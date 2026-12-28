import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { auditLogApi } from "../../api/auditLog.api";
import { AuditLogModule, AuditLogType } from "../../types/auditLog";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useDebounce } from "../../hooks/useDebounce";
import { AuditLogTable } from "../ActivityLog/components/ActivityLogTable";
import { AuditLogCardList } from "../ActivityLog/components/ActivityLogCardList";
import { ModuleLabel, TypeLabel } from "./constants";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export const ActivityLogPage: React.FC = () => {
  const isMobile = useIsMobile();

  const [filters, setFilters] = useState({
    search: "",
    module: undefined as AuditLogModule | undefined,
    type: undefined as AuditLogType | undefined,
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  });
  const debouncedSearch = useDebounce(filters.search, 500);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const startDate = filters.dateRange?.[0]?.toISOString();
  const endDate = filters.dateRange?.[1]?.toISOString();

  const { data: auditLogResponse, isLoading: loading } = useQuery({
    queryKey: [
      "audit-logs",
      pagination.current,
      pagination.pageSize,
      debouncedSearch,
      filters.module,
      filters.type,
      startDate,
      endDate,
    ],
    queryFn: () =>
      auditLogApi.getAuditLogs({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearch,
        module: filters.module,
        type: filters.type,
        startDate,
        endDate,
      }),
  });

  const data = auditLogResponse?.data ?? [];
  const total = auditLogResponse?.total ?? 0;

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({ search: "", module: undefined, type: undefined, dateRange: null });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handlePageChange = ({ page, limit }: { page: number; limit: number }) => {
    setPagination({ current: page, pageSize: limit });
  };

  const sharedProps = {
    data,
    loading,
    total,
    currentPage: pagination.current,
    pageSize: pagination.pageSize,
    onPageChange: handlePageChange,
  };

  return (
    <div className="activity-log-page">
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={10}>
            <Input
              placeholder="Tìm kiếm nội dung lịch sử..."
              value={filters.search}
              prefix={<SearchOutlined />}
              onChange={(e) => handleFiltersChange({ search: e.target.value })}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={16} lg={14}>
            <Space wrap>
              <Button
                icon={<FilterOutlined />}
                type={showAdvancedFilters ? "primary" : "default"}
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
              >
                Bộ lọc nâng cao
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleResetFilters}>
                Làm mới
              </Button>
            </Space>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  Phân mục (Module)
                </Text>
                <Select
                  style={{ width: "100%" }}
                  placeholder="Tất cả module"
                  value={filters.module}
                  onChange={(val) => handleFiltersChange({ module: val })}
                  options={Object.entries(ModuleLabel).map(([key, value]) => ({
                    value: key,
                    label: value,
                  }))}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  Loại hành động
                </Text>
                <Select
                  style={{ width: "100%" }}
                  placeholder="Tất cả loại"
                  value={filters.type}
                  onChange={(val) => handleFiltersChange({ type: val })}
                  options={Object.entries(TypeLabel).map(([key, value]) => ({
                    value: key,
                    label: value,
                  }))}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={12} md={8} lg={8}>
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  Khoảng thời gian
                </Text>
                <RangePicker
                  style={{ width: "100%" }}
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.dateRange}
                  onChange={(val) =>
                    handleFiltersChange({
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
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <Title level={4} className="!m-0">
              Nhật ký hoạt động hệ thống
            </Title>
          </div>
        }
      >
        {isMobile ? (
          <AuditLogCardList {...sharedProps} />
        ) : (
          <AuditLogTable {...sharedProps} />
        )}
      </Card>
    </div>
  );
};