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
import { RoomStatus } from "../../../types/room";
import { ROOM_STATUS_CONFIG } from "../constants";

const { RangePicker } = DatePicker;
const { Text } = Typography;

export interface RoomFilters {
  search: string;
  floor: number | undefined;
  status: RoomStatus | undefined;
  tenant: string;
  dateRange: [dayjs.Dayjs, dayjs.Dayjs] | null;
}

interface RoomFilterProps {
  filters: RoomFilters;
  onFiltersChange: (newFilters: Partial<RoomFilters>) => void;
  floors: number[];
  showAdvancedFilters: boolean;
  onToggleAdvancedFilters: () => void;
  onResetFilters: () => void;
}

export const RoomFilter: React.FC<RoomFilterProps> = ({
  filters,
  onFiltersChange,
  floors,
  showAdvancedFilters,
  onToggleAdvancedFilters,
  onResetFilters,
}) => {
  return (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={8} lg={10}>
          <Input
            placeholder="Tìm kiếm theo mã phòng"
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
            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Tầng
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn tầng"
                value={filters.floor}
                onChange={(val) => onFiltersChange({ floor: val })}
                allowClear
              >
                {floors.map((f) => (
                  <Select.Option key={f} value={f}>
                    Tầng {f}
                  </Select.Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Trạng thái
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Chọn trạng thái"
                value={filters.status}
                onChange={(val) => onFiltersChange({ status: val })}
                allowClear
              >
                {Object.values(RoomStatus).map((s) => (
                  <Select.Option key={s} value={s}>
                    {ROOM_STATUS_CONFIG[s].label}
                  </Select.Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Tìm khách thuê
              </Text>
              <Input
                placeholder="Nhập tên khách thuê..."
                value={filters.tenant}
                onChange={(e) => onFiltersChange({ tenant: e.target.value })}
                allowClear
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Text strong style={{ display: "block", marginBottom: 6 }}>
                Thời gian tạo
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
