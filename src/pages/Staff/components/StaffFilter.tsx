import { FilterOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Card, Col, DatePicker, Flex, Input, Row, Select, Space } from "antd";
import type { Dayjs } from "dayjs";
import { useState } from "react";
import { type StaffStatus, StaffStatusLabel, StaffPositionLabel } from "../../../types/staff";

const { RangePicker } = DatePicker;

export interface StaffFilters {
  search: string;
  status: StaffStatus | "";
  position: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  createdAt: [Dayjs, Dayjs] | null;
}

interface StaffFilterProps {
  filters: StaffFilters;
  onChange: (changes: Partial<StaffFilters>) => void;
  onReset: () => void;
}

export function StaffFilter({ filters, onChange, onReset }: StaffFilterProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  return (
    <Card>
      <Row gutter={[16, 16]} align="bottom">
        <Col xs={24} sm={12} md={8} lg={10}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            aria-label="Tìm kiếm nhân viên"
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
                <label htmlFor="staff-position">Chức vụ</label>
                <Select
                  id="staff-position"
                  placeholder="Chọn chức vụ"
                  value={filters.position || undefined}
                  onChange={(val) => onChange({ position: val ?? "" })}
                  allowClear
                >
                  {Object.entries(StaffPositionLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="staff-status">Trạng thái</label>
                <Select
                  id="staff-status"
                  placeholder="Chọn trạng thái"
                  value={filters.status || undefined}
                  onChange={(val) => onChange({ status: val ?? "" })}
                  allowClear
                >
                  {Object.entries(StaffStatusLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="staff-start-date">Ngày bắt đầu làm việc</label>
                <DatePicker
                  id="staff-start-date"
                  placeholder="Chọn ngày bắt đầu"
                  value={filters.startDate || undefined}
                  onChange={(val) => onChange({ startDate: val })}
                  allowClear
                />
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="staff-end-date">Ngày kết thúc làm việc</label>
                <DatePicker
                  id="staff-end-date"
                  placeholder="Chọn ngày kết thúc"
                  value={filters.endDate || undefined}
                  onChange={(val) => onChange({ endDate: val })}
                  allowClear
                />
              </Flex>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8}>
              <Flex vertical gap="small">
                <label htmlFor="staff-created-at">Thời gian tạo</label>
                <RangePicker
                  id={{ start: "staff-created-at", end: "staff-created-until" }}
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
