import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppstoreOutlined, PlusOutlined, TableOutlined } from "@ant-design/icons";
import { Button, Card, message, Segmented, Space, Typography } from "antd";
import { Pagination } from "../../components/Pagination/Pagination";
import { serviceApi } from "../../api/service.api";
import type {
  CreateServiceRequest,
  Service,
  ServiceSummary as ServiceSummaryData,
} from "../../types/service";
import { useDebounce } from "../../hooks/useDebounce";
import { handleRequestError } from "../../utils/handleRequestError";
import {
  ServiceDetailModal,
  ServiceFilter,
  type ServiceFilters,
  ServiceGrid,
  ServiceModal,
  ServiceSummary,
  ServiceTable,
} from "./components";

const { Title } = Typography;

export const ServicePage: React.FC = () => {
  const [view, setView] = useState<"table" | "grid">("table");
  const queryClient = useQueryClient();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailService, setDetailService] = useState<Service | null>(null);

  const [filters, setFilters] = useState<ServiceFilters>({
    search: "",
    type: undefined,
    unit: undefined,
    isActive: undefined,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const debouncedSearch = useDebounce(filters.search, 500);

  const { data: serviceResponse, isLoading } = useQuery({
    queryKey: [
      "services",
      pagination.current,
      pagination.pageSize,
      debouncedSearch,
      filters.type,
      filters.unit,
      filters.isActive,
    ],
    queryFn: () =>
      serviceApi.getServices({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearch || undefined,
        type: filters.type,
        unit: filters.unit,
        isActive: filters.isActive,
      }),
    staleTime: 1000 * 60 * 5,
  });

  const { data: summaryData, isLoading: summaryLoading } =
    useQuery<ServiceSummaryData>({
      queryKey: ["service-summary"],
      queryFn: () => serviceApi.getServiceSummary(),
      staleTime: 1000 * 60 * 5,
    });

  const services = serviceResponse?.data || [];
  const total = serviceResponse?.total || 0;

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["services"] }),
      queryClient.invalidateQueries({ queryKey: ["service-summary"] }),
    ]);
  };

  const handleFiltersChange = (newFilters: Partial<ServiceFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: "",
      type: undefined,
      unit: undefined,
      isActive: undefined,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleCreateService = () => {
    setMode("create");
    setSelectedService(null);
    setOpen(true);
  };

  const handleEditService = async (service: Service) => {
    try {
      const res = await serviceApi.getServiceById(service.id);
      setSelectedService(res);
      setMode("edit");
      setOpen(true);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải thông tin dịch vụ");
    }
  };

  const handleViewService = async (service: Service) => {
    try {
      const res = await serviceApi.getServiceById(service.id);
      setDetailService(res);
      setDetailOpen(true);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải chi tiết dịch vụ");
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await serviceApi.updateServiceStatus(id);
      message.success("Cập nhật trạng thái thành công");
      await handleRefresh();
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    }
  };

  const handleDeleteService = async (id: number) => {
    try {
      await serviceApi.deleteService(id);
      message.success("Xóa dịch vụ thành công");
      await handleRefresh();
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedService(null);
  };

  const handleSubmit = async (values: CreateServiceRequest) => {
    setModalLoading(true);
    try {
      if (mode === "create") {
        await serviceApi.createService(values);
        message.success("Thêm dịch vụ thành công");
        setPagination((prev) => ({ ...prev, current: 1 }));
        await handleRefresh();
        handleClose();
      } else if (mode === "edit" && selectedService) {
        await serviceApi.updateService(selectedService.id, values);
        message.success("Cập nhật dịch vụ thành công");
        await handleRefresh();
        handleClose();
      }
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="service-page">
      <ServiceSummary
        summary={summaryData}
        loading={summaryLoading}
        selectedIsActive={filters.isActive}
        onSelectIsActive={(isActive) => handleFiltersChange({ isActive })}
      />

      <ServiceFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        showAdvancedFilters={showAdvancedFilters}
        onToggleAdvancedFilters={() =>
          setShowAdvancedFilters(!showAdvancedFilters)
        }
        onResetFilters={handleResetFilters}
      />

      <Card
        title={
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              paddingBlock: 8,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title level={4} style={{ margin: 0 }}>
              Quản lý dịch vụ
            </Title>
            <Space wrap>
              <Segmented<"table" | "grid">
                aria-label="Kiểu hiển thị danh sách dịch vụ"
                value={view}
                onChange={setView}
                options={[
                  { value: "table", icon: <TableOutlined />, label: <span className="sr-only">Bảng</span> },
                  { value: "grid", icon: <AppstoreOutlined />, label: <span className="sr-only">Lưới</span> },
                ]}
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreateService}
              >
                Thêm dịch vụ
              </Button>
            </Space>
          </div>
        }
      >
        {view === "table" ? (
          <ServiceTable
            services={services}
            loading={isLoading}
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onView={handleViewService}
            onEdit={handleEditService}
            onDelete={handleDeleteService}
            onToggleStatus={handleToggleStatus}
          />
        ) : (
          <ServiceGrid
            services={services}
            loading={isLoading}
            onView={handleViewService}
            onEdit={handleEditService}
            onDelete={handleDeleteService}
            onToggleStatus={handleToggleStatus}
          />
        )}
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={total}
          onChange={({ page, limit }) => setPagination({ current: page, pageSize: limit })}
        />
      </Card>

      <ServiceModal
        mode={mode}
        open={open}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        initialData={selectedService}
        loading={modalLoading}
      />

      <ServiceDetailModal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        service={detailService}
      />
    </div>
  );
};
