import React, { useState } from "react";
import {
  AppstoreOutlined,
  DownloadOutlined,
  PlusOutlined,
  TableOutlined,
} from "@ant-design/icons";
import { Button, Card, message, Segmented, Space, Typography } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { contractApi } from "../../api/contract.api";
import { Pagination } from "../../components/Pagination/Pagination";
import { useContract } from "../../hooks/contracts/useContract";
import { handleRequestError } from "../../utils/handleRequestError";
import { CONTRACT_STATUS_CONFIG } from "./constants";
import {
  ContractFilter,
  ContractGrid,
  ContractSummary,
  ContractTable,
} from "./components";

const { Title } = Typography;

export const ContractPage: React.FC = () => {
  const {
    rooms,
    tenants,
    contracts,
    total,
    summary,
    summaryLoading,
    isLoading,
    filters,
    handleFiltersChange,
    showAdvancedFilters,
    setShowAdvancedFilters,
    searchText,
    handleSearch,
    handleResetFilters,
    pagination,
    setPagination,
    isMobile,
    navigate,
    confirmMutation,
  } = useContract();

  const [selectedView, setSelectedView] = useState<"table" | "grid">();
  const view = selectedView ?? (isMobile ? "grid" : "table");

  // Xuất danh sách hợp đồng (theo bộ lọc hiện tại) ra file Excel
  const exportToExcel = async () => {
    try {
      const res = await contractApi.getContracts({
        page: 1,
        limit: 1000,
        search: searchText || undefined,
        status: filters.status,
        roomId: filters.roomId,
        tenantId: filters.tenantId,
        fromDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        toDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      });

      if (!res.data.length) {
        message.warning("Không có hợp đồng nào để xuất");
        return;
      }

      const exportData = res.data.map((contract, index) => ({
        STT: index + 1,
        "Mã hợp đồng": contract.contractNumber,
        Phòng: contract.room?.roomCode ?? "",
        "Khách thuê": contract.tenant?.fullName ?? "",
        "Ngày bắt đầu": dayjs(contract.startDate).format("DD/MM/YYYY"),
        "Ngày kết thúc": dayjs(contract.endDate).format("DD/MM/YYYY"),
        "Giá thuê": contract.monthlyRent,
        "Tiền cọc": contract.depositAmount,
        "Trạng thái": CONTRACT_STATUS_CONFIG[contract.status].label,
        "Ngày tạo": contract.createdAt
          ? dayjs(contract.createdAt).format("DD/MM/YYYY HH:mm")
          : "",
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Danh Sách Hợp Đồng");
      XLSX.writeFile(
        wb,
        `Danh_Sach_Hop_Dong_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`,
      );
      message.success("Xuất file Excel thành công!");
    } catch (error) {
      console.error(error);
      handleRequestError(error);
    }
  };

  return (
    <div className="p-2 sm:p-6 lg:p-8 min-h-full">
      <div className="max-w-7xl mx-auto">
        <ContractSummary
          summary={summary}
          loading={summaryLoading}
          selectedStatus={filters.status}
          onSelectStatus={(status) => handleFiltersChange({ status })}
        />

        <ContractFilter
          filters={filters}
          onFiltersChange={handleFiltersChange}
          searchText={searchText}
          onSearch={handleSearch}
          rooms={rooms}
          tenants={tenants}
          showAdvancedFilters={showAdvancedFilters}
          onToggleAdvancedFilters={() =>
            setShowAdvancedFilters((prev) => !prev)
          }
          onResetFilters={handleResetFilters}
        />

        <Card
          className="rounded-3xl shadow-sm overflow-hidden"
          title={
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <Title level={4} className="!m-0">
                Danh sách hợp đồng
              </Title>
              <Space wrap>
                <Segmented<"table" | "grid">
                  aria-label="Kiểu hiển thị danh sách hợp đồng"
                  value={view}
                  onChange={setSelectedView}
                  options={[
                    { value: "table", icon: <TableOutlined /> },
                    { value: "grid", icon: <AppstoreOutlined /> },
                  ]}
                />
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={exportToExcel}
                >
                  Xuất file excel
                </Button>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => navigate("/admin/contracts/create")}
                >
                  Tạo hợp đồng mới
                </Button>
              </Space>
            </div>
          }
        >
          {view === "table" ? (
            <ContractTable
              contracts={contracts}
              loading={isLoading}
              fixedColumns={!isMobile}
              onConfirmContract={confirmMutation.mutate}
            />
          ) : (
            <ContractGrid
              contracts={contracts}
              loading={isLoading}
              onConfirmContract={confirmMutation.mutate}
            />
          )}

          <Pagination
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onChange={({ page, limit }) =>
              setPagination((prev) => ({
                ...prev,
                current: page,
                pageSize: limit,
              }))
            }
          />
        </Card>
      </div>
    </div>
  );
};
