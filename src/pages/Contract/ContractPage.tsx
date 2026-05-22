import React from "react";
import { Card } from "antd";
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

  // Show card view on mobile, tablet
  const isCardView = isMobile;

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

          {/* Table */}
          {isCardView ? (
            <ContractCardList
              contracts={contracts}
              onConfirmContract={confirmMutation.mutate}
            />
          ) : (
            <ContractTable
              contracts={contracts}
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
