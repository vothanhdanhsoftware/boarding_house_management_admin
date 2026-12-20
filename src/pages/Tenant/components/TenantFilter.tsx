import { FilterOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Card, Col, DatePicker, Flex, Input, Row, Select, Space } from "antd";
import type { Dayjs } from "dayjs";
import { useState } from "react";
import { type TenantStatus, TenantStatusLabel } from "../../../types/tenant";

const { RangePicker } = DatePicker;

export interface TenantFilters {
  search: string;
  status: TenantStatus | "";
  gender: string;
  createdAt: [Dayjs, Dayjs] | null;
}

interface TenantFilterProps {
  filters: TenantFilters;
  onChange: (changes: Partial<TenantFilters>) => void;
  onReset: () => void;
}

export function TenantFilter({ filters, onChange, onReset }: TenantFilterProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  return (
    <Card>
      <Row gutter={[16, 16]} align="bottom">
        <Col xs={24} sm={12} md={8} lg={10}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            aria-label="Tìm kiếm khách thuê"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Tìm kiếm tên, CCCD, số điện thoại..."
          />
        </Col>
        <Col xs={24} sm={12} md={8} lg={14}>
          <Space wrap>
            <Button
              icon={<FilterOutlined />}
              type={showAdvancedFilters ? "primary" : "default"}
              aria-expanded={showAdvancedFilters}
              onClick={() => setShowAdvancedFilters((open) => !open)}
            >
              Bộ lọc nâng cao
            </Button>
            <Button icon={<ReloadOutlined />} onClick={onReset}>
              Làm mới
            </Button>
          </Space>
        </Col>

        {showAdvancedFilters && (
          <>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="tenant-status">Trạng thái</label>
                <Select
                  id="tenant-status"
                  placeholder="Chọn trạng thái"
                  value={filters.status || undefined}
                  onChange={(val) => onChange({ status: val ?? "" })}
                  allowClear
                >
                  {Object.entries(TenantStatusLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="tenant-gender">Giới tính</label>
                <Select
                  id="tenant-gender"
                  placeholder="Chọn giới tính"
                  value={filters.gender || undefined}
                  onChange={(gender) => onChange({ gender: gender ?? "" })}
                  options={[
                    { value: "MALE", label: "Nam" },
                    { value: "FEMALE", label: "Nữ" },
                    { value: "OTHER", label: "Khác" },
                  ]}
                  allowClear
                />
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8}>
              <Flex vertical gap="small">
                <label htmlFor="tenant-created-at">Thời gian tạo</label>
                <RangePicker
                  id={{ start: "tenant-created-at", end: "tenant-created-until" }}
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.createdAt}
                  onChange={(dates) => {
                    const [start, end] = dates ?? [];
                    onChange({ createdAt: start && end ? [start, end] : null });
                  }}
                />
              </Flex>
            </Col>
          </>
        )}
      </Row>
    </Card>
  );
}
