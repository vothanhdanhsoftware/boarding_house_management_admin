import { useState, useEffect } from "react";
import { Card, Col, DatePicker, Row, Select, Typography } from "antd";
import dayjs from "dayjs";
import { auditLogApi } from "../../api/auditLog.api";
import { type AuditLog, AuditLogModule, AuditLogType } from "../../types/auditLog";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useDebounce } from "../../hooks/useDebounce";
import { SearchInput } from "../../components/common/SearchInput";
import { AdvancedFilterButton } from "../../components/common/AdvancedFilterButton";
import { ResetButton } from "../../components/common/ResetButton";
import { AuditLogTable } from "../ActivityLog/components/ActivityLogTable";
import { AuditLogCardList } from "../ActivityLog/components/ActivityLogCardList";
import { ModuleLabel, TypeLabel } from "./constants";

const { Title } = Typography;
const { RangePicker } = DatePicker;

export const ActivityLogPage: React.FC = () => {
  const isMobile = useIsMobile();

  const [filters, setFilters] = useState({
    search: "",
    module: undefined as AuditLogModule | undefined,
    type: undefined as AuditLogType | undefined,
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  });
  const debouncedSearch = useDebounce(filters.search, 500); // chỉ debounce search
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [data, setData] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await auditLogApi.getAuditLogs({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearch,
        module: filters.module,
        type: filters.type,
        startDate: filters.dateRange?.[0]?.toISOString(),
        endDate: filters.dateRange?.[1]?.toISOString(),
      });
      setData(res.data || []);
      setTotal(res.total || 0);
    } catch (error) {
      console.error("Lỗi khi tải nhật ký hoạt động:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAuditLogs();
  }, [
    pagination.current,
    pagination.pageSize,
    debouncedSearch,
    filters.module,
    filters.type,
    filters.dateRange,
  ]);

  const handleResetFilters = () => {
    setFilters({ search: "", module: undefined, type: undefined, dateRange: null });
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
                  onChange={(value) => setFilters({ ...filters, search: value })}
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
                    <Select.Option key={key} value={key}>{value}</Select.Option>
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
                    <Select.Option key={key} value={key}>{value}</Select.Option>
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
        {isMobile
          ? <AuditLogCardList {...sharedProps} />
          : <AuditLogTable {...sharedProps} />
        }
      </Card>
    </div>
  );
};