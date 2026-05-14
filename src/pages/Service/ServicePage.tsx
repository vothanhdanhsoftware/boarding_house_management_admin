import React, { useEffect, useMemo, useRef, useState } from "react";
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
  PauseOutlined,
  PlusOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import { serviceApi } from "../../api/service.api";
import { ServiceType, ServiceUnit } from "../../types/service";
import type { Service } from "../../types/service";
import type { ColumnsType } from "antd/es/table";
import { useDebounce } from "../../hooks/useDebounce";
import { ServiceModal, type ServiceModalRef } from "./ServiceModal";
import {
  ServiceDetailModal,
  type ServiceDetailModalRef,
} from "./ServiceModalDetail";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;

export const ServicePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const modalRef = useRef<ServiceModalRef>(null);
  const detailModalRef = useRef<ServiceDetailModalRef>(null);
  const [data, setData] = useState<Service[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    type: undefined as ServiceType | undefined,
    unit: undefined as ServiceUnit | undefined,
  });
  const debouncedSearch = useDebounce(filters.search, 500);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchServices = async ({
    page,
    limit,
    filters,
  }: {
    page: number;
    limit: number;
    filters: {
      search: string;
      type: ServiceType | undefined;
      unit: ServiceUnit | undefined;
    };
  }) => {
    setLoading(true);
    try {
      const res = await serviceApi.getServices({ page, limit, ...filters });
      setData(res.data);
      setPagination((prev) => ({
        ...prev,
        current: res.page,
        total: res.total,
        pageSize: res.limit,
      }));
    } catch (error) {
      console.error(error);
      message.error("Không thể tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices({
      page: pagination.current,
      limit: pagination.pageSize,
      filters,
    });
  }, [debouncedSearch, filters.type, filters.unit]);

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
    fetchServices({
      page: pagination.current,
      limit: pagination.pageSize,
      filters: { search: "", type: undefined, unit: undefined },
    });
  };

  // Handle update status
  const handleUpdateStatus = async (id: number) => {
    try {
      setLoading(true);
      await serviceApi.updateServiceStatus(id);
      message.success("Cập nhật trạng thái thành công");
      fetchServices({
        page: pagination.current,
        limit: pagination.pageSize,
        filters,
      });
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await serviceApi.deleteService(id);
      message.success("Xóa dịch vụ thành công");
      fetchServices({
        page: pagination.current,
        limit: pagination.pageSize,
        filters,
      });
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading(false);
    }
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
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date: string) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record: Service) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => detailModalRef.current?.handleView(record)}
          />
          {record.isActive && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              onClick={() => modalRef.current?.handleUpdate(record)}
            />
          )}
          {!record.isActive && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              disabled
            />
          )}

          {record.isActive && (
            <Button
              type="text"
              icon={<PauseOutlined />}
              title="Ngừng hoạt động"
              onClick={() => {
                handleUpdateStatus(record.id);
              }}
            />
          )}
          {!record.isActive && (
            <Button
              type="text"
              icon={<PlayCircleOutlined />}
              title="Hoạt động"
              onClick={() => {
                handleUpdateStatus(record.id);
              }}
            />
          )}
          <Popconfirm
            title="Xóa dịch vụ"
            description="Bạn có chắc chắn muốn xóa dịch vụ này không?"
            onConfirm={() => {
              handleDelete(record.id);
            }}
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
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                modalRef.current?.handleCreate();
              }}
            >
              Thêm dịch vụ
            </Button>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={({ page, limit }) => {
            setPagination((prev) => ({
              ...prev,
              current: page,
              pageSize: limit,
            }));
            fetchServices({ page, limit, filters });
          }}
        />
      </Card>

      <ServiceModal
        ref={modalRef}
        onSubmitOk={() =>
          fetchServices({
            page: pagination.current,
            limit: pagination.pageSize,
            filters,
          })
        }
      />
      <ServiceDetailModal modalRef={detailModalRef} />
    </div>
  );
};
