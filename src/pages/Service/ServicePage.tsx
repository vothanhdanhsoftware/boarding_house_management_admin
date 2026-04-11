import React, { useEffect, useMemo, useState } from "react";
import {
  Table,
  Button,
  Space,
  Card,
  Input,
  Tag,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Select,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  EyeOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import { serviceApi } from "../../api/service.api";
import { ServiceType, ServiceUnit } from "../../types/service";
import type { Service } from "../../types/service";
import type { ColumnsType } from "antd/es/table";
import { useDebounce } from "../../hooks/useDebounce";

const { Title } = Typography;

export const ServicePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Service[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    type: undefined as ServiceType | undefined,
    unit: undefined as ServiceUnit | undefined,
  });
  const debouncedSearch = useDebounce(filters.search, 500);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await serviceApi.getServices();
      setData(res.data);
    } catch (error) {
      console.error(error);
      message.error("Không thể tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Lọc data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchSearch =
        !debouncedSearch || item.name.includes(debouncedSearch);
      const matchType = !filters.type || item.type === filters.type;
      const matchUnit = !filters.unit || item.unit === filters.unit;
      return matchSearch && matchType && matchUnit;
    });
  }, [data, debouncedSearch, filters]);

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      search: "",
      type: undefined,
      unit: undefined,
    });
    fetchServices();
  };

  const columns: ColumnsType<Service> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      render: (text, record, index) => <strong>{`#${index + 1}`}</strong>,
    },
    {
      title: "Tên dịch vụ",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Loại dịch vụ",
      dataIndex: "type",
      key: "type",
      render: (type: ServiceType) => {
        let color = "blue";
        if (type === ServiceType.ELECTRICITY) color = "orange";
        if (type === ServiceType.WATER) color = "cyan";
        return <Tag color={color}>{type}</Tag>;
      },
    },
    {
      title: "Đơn giá",
      dataIndex: "unitPrice",
      key: "unitPrice",
      render: (price: number) =>
        new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(price),
    },
    {
      title: "Đơn vị",
      dataIndex: "unit",
      key: "unit",
      render: (unit: ServiceUnit) => <Tag>{unit}</Tag>,
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "success" : "error"}>
          {isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "action",
      render: () => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => {}}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            title="Chỉnh sửa"
            onClick={() => {}}
          />
          <Popconfirm
            title="Xóa dịch vụ"
            description="Bạn có chắc chắn muốn xóa dịch vụ này không?"
            onConfirm={() => {}}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} title="Xóa" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="service-page">
      {/* Bộ lọc */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="Tìm kiếm tên dịch vụ"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="Chọn loại dịch vụ"
              style={{ width: "100%" }}
              options={Object.values(ServiceType).map((type) => ({
                value: type,
                label: type,
              }))}
              value={filters.type}
              onChange={(value) => setFilters({ ...filters, type: value })}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="Chọn đơn vị tính"
              style={{ width: "100%" }}
              options={Object.values(ServiceUnit).map((unit) => ({
                value: unit,
                label: unit,
              }))}
              value={filters.unit}
              onChange={(value) => setFilters({ ...filters, unit: value })}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Space>
              <Button
                icon={<FilterOutlined />}
                type="primary"
                onClick={() => {}}
              >
                Lọc ({filteredData.length})
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleResetFilters}>
                Reset
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Bảng dữ liệu */}
      <Card
        title={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title
              level={4}
              style={{
                margin: 0,
                fontFamily: "sans-serif",
                fontStyle: "italic",
              }}
            >
              Quản lý dịch vụ
            </Title>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, position: ["bottomCenter"] }}
        />
      </Card>
    </div>
  );
};
