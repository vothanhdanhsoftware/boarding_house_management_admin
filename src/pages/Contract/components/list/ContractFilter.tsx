import React from "react";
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
import {
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type dayjs from "dayjs";
import type { ContractFilters } from "../../../../hooks/contracts/useContract";
import type { Room } from "../../../../types/room";
import type { Tenant } from "../../../../types/tenant";
import { CONTRACT_STATUS_OPTIONS } from "../../constants";

const { RangePicker } = DatePicker;
const { Text } = Typography;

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

export const ContractFilter: React.FC<ContractFilterProps> = ({
  searchText,
  onSearch,
  filters,
  onFiltersChange,
  rooms,
  tenants,
  showAdvancedFilters,
  onToggleAdvancedFilters,
  onResetFilters,
}) => {
  return (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={8} lg={10}>
          <Input
            placeholder="Tìm kiếm theo mã hợp đồng, khách thuê"
            value={searchText}
            prefix={<SearchOutlined />}
            onChange={(e) => onSearch(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={16} lg={14}>
          <Space wrap>
            <Button
              icon={<FilterOutlined />}
              type={showAdvancedFilters ? "primary" : "default"}
              onClick={onToggleAdvancedFilters}
            >
              Bộ lọc nâng cao
            </Button>
            <Button icon={<ReloadOutlined />} onClick={onResetFilters}>
              Làm mới
            </Button>
          </Space>
        </Col>

        {showAdvancedFilters && (
          <>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Trạng thái
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn trạng thái"
                value={filters.status}
                onChange={(val) => onFiltersChange({ status: val })}
                options={CONTRACT_STATUS_OPTIONS}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Khách thuê
              </Text>
              <Select
                style={{ width: "100%" }}
                showSearch
                optionFilterProp="label"
                placeholder="Chọn khách thuê"
                value={filters.tenantId}
                onChange={(val) => onFiltersChange({ tenantId: val })}
                options={tenants.map((t) => ({ value: t.id, label: t.fullName }))}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Phòng
              </Text>
              <Select
                style={{ width: "100%" }}
                showSearch
                optionFilterProp="label"
                placeholder="Chọn phòng"
                value={filters.roomId}
                onChange={(val) => onFiltersChange({ roomId: val })}
                options={rooms.map((r) => ({
                  value: r.id,
                  label: `${r.roomCode}${r.name ? ` - ${r.name}` : ""}`,
                }))}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Ngày tạo
              </Text>
              <RangePicker
                style={{ width: "100%" }}
                placeholder={["Từ ngày", "Đến ngày"]}
                value={filters.dateRange}
                onChange={(val) =>
                  onFiltersChange({
                    dateRange: val as [dayjs.Dayjs, dayjs.Dayjs] | null,
                  })
                }
              />
            </Col>
          </>
        )}
      </Row>
    </Card>
  );
};
