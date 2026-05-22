import { Col, Row, Select, DatePicker, Tag } from "antd";
import { AdvancedFilterButton } from "../../../components/common/AdvancedFilterButton";
import { SearchInput } from "../../../components/common/SearchInput";
import { ContractStatus } from "../../../types/contract";
import type { ContractFilters } from "../../../hooks/contracts/useContract";
import type { Room } from "../../../types/room";
import type { Tenant } from "../../../types/tenant";
import { ResetButton } from "../../../components/common/ResetButton";

const { RangePicker } = DatePicker;

interface ContractFilterProps {
  searchText: string;
  onSearch: (value: string) => void;
  filters: ContractFilters;
  onFiltersChange: (newFilters: Partial<ContractFilters>) => void;
  rooms: Room[];
  tenants: Tenant[];
  showAdvancedFilters: boolean;
  onToggleAdvancedFilters: () => void;
  onResetFilters: () => void;
}

export const ContractFilter = ({
  searchText,
  onSearch,
  filters,
  onFiltersChange,
  rooms,
  tenants,
  showAdvancedFilters,
  onToggleAdvancedFilters,
  onResetFilters,
}: ContractFilterProps) => {
  return (
    <div className="flex flex-col gap-6 mb-8">
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <SearchInput value={searchText} onChange={onSearch} />

        <div className="flex gap-2">
          <AdvancedFilterButton
            showAdvancedFilters={showAdvancedFilters}
            onClick={onToggleAdvancedFilters}
          />

          <ResetButton onClick={onResetFilters} />
        </div>
      </div>

      {showAdvancedFilters && (
        <div className="p-6 bg-gray-50 rounded-3xl">
          <Row gutter={[24, 24]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                Trạng thái
              </p>
              <Select
                className="w-full h-12 rounded-2xl border-slate-100"
                placeholder="Trạng thái"
                value={filters.status}
                onChange={(val) =>
                  onFiltersChange({ status: val as ContractStatus })
                }
                allowClear
              >
                {Object.values(ContractStatus).map((s) => (
                  <Select.Option key={s} value={s}>
                    <Tag>{s}</Tag>
                  </Select.Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                Khách thuê
              </p>
              <Select
                showSearch
                className="w-full h-12 rounded-2xl border-slate-100"
                placeholder="Khách thuê"
                value={filters.tenantId}
                onChange={(val) => onFiltersChange({ tenantId: val as number })}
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
              <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                Phòng
              </p>
              <Select
                showSearch
                className="w-full h-12 rounded-2xl border-slate-100"
                placeholder="Phòng"
                value={filters.roomId}
                onChange={(val) => onFiltersChange({ roomId: val as number })}
                allowClear
              >
                {rooms.map((r) => (
                  <Select.Option key={r.id} value={r.id}>
                    {r.roomCode} {r.name && `- ${r.name}`}
                  </Select.Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={24} md={8} lg={6}>
              <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                Ngày tạo
              </p>
              <RangePicker
                className="w-full h-12 rounded-2xl border-slate-100"
                placeholder={["Từ", "Đến"]}
                value={filters.dateRange}
                onChange={(val) => onFiltersChange({ dateRange: val })}
              />
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
};
