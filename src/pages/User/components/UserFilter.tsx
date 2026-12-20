import { FilterOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Card, Col, Flex, Input, Row, Select, Space } from "antd";
import { useState } from "react";
import { RoleType, UserStatusLabel } from "../../../types/user";

export interface UserFilters {
  search: string;
  roleName?: RoleType;
  isActive?: boolean;
}

interface UserFilterProps {
  filters: UserFilters;
  selectedStatus?: keyof typeof UserStatusLabel;
  onFiltersChange: (changes: Partial<UserFilters>) => void;
  onSelectStatus: (status?: keyof typeof UserStatusLabel) => void;
  onReset: () => void;
}

export function UserFilter({ filters, selectedStatus, onFiltersChange, onSelectStatus, onReset }: UserFilterProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  return (
    <Card>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} md={10}>
          <Input
            prefix={<SearchOutlined />}
            aria-label="Tìm kiếm người dùng"
            placeholder="Tìm kiếm tên người dùng, email, số điện thoại"
            value={filters.search}
            onChange={(event) => onFiltersChange({ search: event.target.value })}
            allowClear
          />
        </Col>
        <Col xs={24} md={14}>
          <Space wrap>
            <Button
              icon={<FilterOutlined />}
              type={showAdvancedFilters ? "primary" : "default"}
              aria-expanded={showAdvancedFilters}
              onClick={() => setShowAdvancedFilters((open) => !open)}
            >
              Bộ lọc nâng cao
            </Button>
            <Button icon={<ReloadOutlined />} onClick={onReset}>Làm mới</Button>
          </Space>
        </Col>
        {showAdvancedFilters && (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="user-role">Vai trò</label>
                <Select
                  id="user-role"
                  placeholder="Chọn vai trò"
                  value={filters.roleName}
                  onChange={(roleName) => onFiltersChange({ roleName })}
                  options={Object.values(RoleType).map((role) => ({ label: role, value: role }))}
                  allowClear
                />
              </Flex>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Flex vertical gap="small">
                <label htmlFor="user-status">Trạng thái</label>
                <Select<keyof typeof UserStatusLabel>
                  id="user-status"
                  placeholder="Chọn trạng thái"
                  value={selectedStatus}
                  onChange={onSelectStatus}
                  options={Object.entries(UserStatusLabel).map(([value, label]) => ({ value, label }))}
                  allowClear
                />
              </Flex>
            </Col>
          </>
        )}
      </Row>
    </Card>
  );
}
