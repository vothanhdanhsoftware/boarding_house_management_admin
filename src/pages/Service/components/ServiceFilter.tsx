import React from "react";
import {
  Button,
  Card,
  Col,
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
import type { ServiceType, ServiceUnit } from "../../../types/service";
import {
  SERVICE_STATUS_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  SERVICE_UNIT_OPTIONS,
} from "../constants";

const { Text } = Typography;

export interface ServiceFilters {
  search: string;
  type: ServiceType | undefined;
  unit: ServiceUnit | undefined;
  isActive: boolean | undefined;
}

interface ServiceFilterProps {
  filters: ServiceFilters;
  onFiltersChange: (newFilters: Partial<ServiceFilters>) => void;
  showAdvancedFilters: boolean;
  onToggleAdvancedFilters: () => void;
  onResetFilters: () => void;
}

export const ServiceFilter: React.FC<ServiceFilterProps> = ({
  filters,
  onFiltersChange,
  showAdvancedFilters,
  onToggleAdvancedFilters,
  onResetFilters,
}) => {
  return (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={8} lg={10}>
          <Input
            placeholder="Tìm kiếm tên dịch vụ"
            value={filters.search}
            prefix={<SearchOutlined />}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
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
            <Col xs={24} sm={12} md={8} lg={8}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Loại dịch vụ
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn loại dịch vụ"
                options={SERVICE_TYPE_OPTIONS}
                value={filters.type}
                onChange={(val) => onFiltersChange({ type: val })}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={8}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Đơn vị tính
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn đơn vị tính"
                options={SERVICE_UNIT_OPTIONS}
                value={filters.unit}
                onChange={(val) => onFiltersChange({ unit: val })}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={8}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Trạng thái
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn trạng thái"
                options={SERVICE_STATUS_OPTIONS}
                value={filters.isActive}
                onChange={(val) => onFiltersChange({ isActive: val })}
                allowClear
              />
            </Col>
          </>
        )}
      </Row>
    </Card>
  );
};
