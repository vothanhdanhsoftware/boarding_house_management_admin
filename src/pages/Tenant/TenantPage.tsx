import {
  TenantCreateModal,
  TenantDetailModal,
  TenantEditModal,
  TenantFilter,
  TenantGrid,
  TenantTable,
  type TenantFilters,
} from "./components";
import { StatusSummaryCards } from "../../components/common/StatusSummaryCards";
import {
  Button,
  Card,
  message,
  Space,
  Segmented,
  Typography,
  Flex,
} from "antd";
import {
  PlusOutlined,
  TableOutlined,
  AppstoreOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tenantApi } from "../../api/tenant.api";
import { TenantStatus, TenantStatusLabel } from "../../types/tenant";
import type { Tenant } from "../../types/tenant";
import { Pagination } from "../../components/Pagination/Pagination";
import { useDebounce } from "../../hooks/useDebounce";

const { Title } = Typography;

const TenantPage = () => {
  const [view, setView] = useState<"table" | "grid">("table");
  const queryClient = useQueryClient();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [editTenant, setEditTenant] = useState<Tenant | null>(null);
  const [detailTenant, setDetailTenant] = useState<Tenant | null>(null);
  const [filters, setFilters] = useState<TenantFilters>({
    search: "",
    status: "",
    gender: "",
    createdAt: null,
  });

  const debouncedSearch = useDebounce(filters.search, 500);

  const { data: tenantData, isLoading } = useQuery({
    queryKey: [
      "tenants",
      pagination.current,
      pagination.pageSize,
      debouncedSearch,
      filters.status,
      filters.gender,
      filters.createdAt?.[0]?.toISOString(),
      filters.createdAt?.[1]?.toISOString(),
    ],
    queryFn: async () => {
      let createdAt = undefined;
      if (filters.createdAt) {
        createdAt = `${filters.createdAt[0].toISOString()}to${filters.createdAt[1].toISOString()}`;
      }

      const res = await tenantApi.getTenants({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearch,
        status: filters.status || undefined,
        gender: filters.gender || undefined,
        createdAt: createdAt || undefined,
      });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const tenants = tenantData?.data || [];
  const total = tenantData?.total || 0;

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["tenants", "summary"],
    queryFn: tenantApi.getSummary,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["tenants"] });
    queryClient.invalidateQueries({ queryKey: ["users"] });
  };

  const handleFiltersChange = (changes: Partial<TenantFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    handleFiltersChange({
      search: "",
      status: "",
      gender: "",
      createdAt: null,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await tenantApi.deleteTenant(id);
      message.success("Xóa khách thuê thành công");
      handleRefresh();
    } catch (error) {
      console.error(error);
      message.error("Xóa khách thuê thất bại");
    }
  };

  const handleUpdateStatus = async (
    id: number,
    currentStatus: TenantStatus,
  ) => {
    try {
      const newStatus =
        currentStatus === TenantStatus.ACTIVE
          ? TenantStatus.INACTIVE
          : TenantStatus.ACTIVE;
      await tenantApi.updateStatus(id, newStatus);
      message.success("Cập nhật trạng thái thành công");
      handleRefresh();
    } catch (error) {
      console.error(error);
      message.error("Cập nhật trạng thái thất bại");
    }
  };

  return (
    <Flex vertical gap="middle" className="p-6">
      <StatusSummaryCards
        title="Tổng số khách thuê"
        labels={TenantStatusLabel}
        summary={summary}
        loading={summaryLoading}
        selected={filters.status || undefined}
        onSelect={(status) => handleFiltersChange({ status: status ?? "" })}
      />
      <TenantFilter filters={filters} onChange={handleFiltersChange} onReset={handleResetFilters} />

      {/* Bảng dữ liệu */}
      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <Title level={4} className="!m-0">Danh sách khách thuê</Title>
            <Space wrap>
              <Segmented<"table" | "grid">
                aria-label="Kiểu hiển thị danh sách khách thuê"
                value={view}
                onChange={setView}
                options={[
                  { value: "table", icon: <TableOutlined />, label: <span className="sr-only">Bảng</span> },
                  { value: "grid", icon: <AppstoreOutlined />, label: <span className="sr-only">Lưới</span> },
                ]}
              />
              <Button
                type="primary"
                icon={<DownloadOutlined />}
              >
                Xuất file excel
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setCreateOpen(true)}
              >
                Thêm khách thuê
              </Button>
            </Space>
          </div>
        }
        className="rounded-2xl shadow-sm"
      >
        {view === "table" ? (
          <TenantTable
            tenants={tenants}
            loading={isLoading}
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onView={setDetailTenant}
            onEdit={setEditTenant}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
          />
        ) : (
          <TenantGrid
            tenants={tenants}
            loading={isLoading}
            onView={setDetailTenant}
            onEdit={setEditTenant}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
          />
        )}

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

      {createOpen && (
        <TenantCreateModal onCancel={() => setCreateOpen(false)} onSuccess={handleRefresh} />
      )}
      {editTenant && (
        <TenantEditModal
          key={editTenant.id}
          tenant={editTenant}
          onCancel={() => setEditTenant(null)}
          onSuccess={handleRefresh}
        />
      )}
      {detailTenant && (
        <TenantDetailModal
          key={detailTenant.id}
          tenant={detailTenant}
          onCancel={() => setDetailTenant(null)}
        />
      )}
    </Flex>
  );
};

export default TenantPage;
