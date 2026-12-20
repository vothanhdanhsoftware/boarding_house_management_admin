import React, { useState } from "react";
import { AppstoreOutlined, TableOutlined } from "@ant-design/icons";
import { Card, Segmented } from "antd";
import { useContract } from "../../hooks/contracts/useContract";
import {
  ContractCardList,
  ContractFilter,
  ContractHeader,
  ContractTable,
} from "./components";
import { Pagination } from "../../components/Pagination/Pagination";

export const ContractPage: React.FC = () => {
  const {
    rooms,
    tenants,
    contracts,
    total,
    filters,
    setFilters,
    showAdvancedFilters,
    setShowAdvancedFilters,
    searchText,
    handleSearch,
    handleResetFilters,
    pagination,
    setPagination,
    isMobile,
    confirmMutation,
  } = useContract();

  const [selectedView, setSelectedView] = useState<"table" | "grid">();
  const view = selectedView ?? (isMobile ? "grid" : "table");

  return (
    <div className="p-2 sm:p-6 lg:p-8 min-h-full">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <ContractHeader contracts={contracts} total={total} />

        {/* Content Section */}
        <Card className="rounded-3xl shadow-sm overflow-hidden p-2">
          <ContractFilter
            filters={filters}
            onFiltersChange={(newFilters) => {
              setFilters((prev) => ({
                ...prev,
                ...newFilters,
              }));
              setPagination((prev) => ({
                ...prev,
                current: 1,
              }));
            }}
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

          <div className="mb-4 flex justify-end">
            <Segmented<"table" | "grid">
              aria-label="Kiểu hiển thị danh sách hợp đồng"
              value={view}
              onChange={setSelectedView}
              options={[
                { value: "table", icon: <TableOutlined />, label: <span className="sr-only">Bảng</span> },
                { value: "grid", icon: <AppstoreOutlined />, label: <span className="sr-only">Lưới</span> },
              ]}
            />
          </div>
          {view === "grid" ? (
            <ContractCardList
              contracts={contracts}
              onConfirmContract={confirmMutation.mutate}
            />
          ) : (
            <ContractTable
              contracts={contracts}
              fixedColumns={!isMobile}
              onConfirmContract={confirmMutation.mutate}
            />
          )}

          {/* Pagination */}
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

    </div>
  );
};
