import {
  Button,
  Card,
  Input,
  message,
  Space,
  Table,
  Tag,
  Typography,
  Popconfirm,
  Tooltip,
  Row,
  Col,
  DatePicker,
  Select,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  FilterOutlined,
  DownloadOutlined,
  PauseOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import { useEffect, useState, useRef, useCallback } from "react";
import { tenantApi } from "../../api/tenant.api";
import { TenantStatus } from "../../types/tenant";
import type { Tenant } from "../../types/tenant";
import {
  TenantCreateModal,
  type TenantCreateModalRef,
} from "./components/TenantCreateModal";
import {
  TenantEditModal,
  type TenantEditModalRef,
} from "./components/TenantEditModal";
import {
  TenantModalDetail,
  type TenantModalDetailRef,
} from "./components/TenantModalDetail";
import { Pagination } from "../../components/Pagination/Pagination";
import { useDebounce } from "../../hooks/useDebounce";
import { formatDate, formatDateTime } from "../../utils/dataFormat";
import type { ColumnsType } from "antd/es/table";

const { Title } = Typography;
const { RangePicker } = DatePicker;

const TenantPage = () => {
  const [data, setData] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [filters, setFilters] = useState({
    search: "",
    status: "" as TenantStatus | "",
    gender: "",
    createdAt: undefined,
  });

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const debouncedSearch = useDebounce(filters.search, 500);

  const createModalRef = useRef<TenantCreateModalRef>(null);
  const editModalRef = useRef<TenantEditModalRef>(null);
  const detailModalRef = useRef<TenantModalDetailRef>(null);

  const fetchTenants = useCallback(
    async (page = pagination.current, limit = pagination.pageSize) => {
      setLoading(true);
      try {
        let createdAt = undefined;
        if (filters.createdAt) {
          createdAt = `${filters.createdAt[0].toISOString()}to${filters.createdAt[1].toISOString()}`;
        }

        const res = await tenantApi.getTenants({
          page,
          limit,
          search: debouncedSearch,
          status: filters.status || undefined,
          gender: filters.gender || undefined,
          createdAt: createdAt || undefined,
        });
        setData(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: page,
          pageSize: limit,
        }));
      } catch (error) {
        console.error(error);
        message.error("Không thể tải danh sách khách thuê");
      } finally {
        setLoading(false);
      }
    },
    [
      pagination.current,
      pagination.pageSize,
      debouncedSearch,
      filters.status,
      filters.gender,
      filters.createdAt,
    ],
  );

  useEffect(() => {
    fetchTenants(1);
  }, [debouncedSearch, filters.status, filters.gender, filters.createdAt]);

  const handleResetFilters = () => {
    setFilters({
      search: "",
      status: "",
      gender: "",
      createdAt: null,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await tenantApi.deleteTenant(id);
      message.success("Xóa khách thuê thành công");
      fetchTenants();
    } catch (error) {
      console.error(error);
      message.error("Xóa khách thuê thất bại");
    }
  };

  const handleUpdateStatus = async (
    id: number,
    currentStatus: TenantStatus,
  ) => {
    try {
      const newStatus =
        currentStatus === TenantStatus.ACTIVE
          ? TenantStatus.INACTIVE
          : TenantStatus.ACTIVE;
      await tenantApi.updateStatus(id, newStatus);
      message.success("Cập nhật trạng thái thành công");
      fetchTenants();
    } catch (error) {
      console.error(error);
      message.error("Cập nhật trạng thái thất bại");
    }
  };

  const columns: ColumnsType<Tenant> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      fixed: "left",
      render: (_, __, index: number) =>
        pagination.total -
        (pagination.current - 1) * pagination.pageSize -
        index,
    },
    {
      title: "Họ và tên",
      dataIndex: "fullName",
      key: "fullName",
      fixed: "left",
      render: (text: string) => (
        <Typography.Text strong>{text}</Typography.Text>
      ),
    },
    {
      title: "Số CMND/CCCD",
      dataIndex: "idNumber",
      key: "idNumber",
      fixed: "left",
      render: (text: string) => (
        <Typography.Text copyable>{text}</Typography.Text>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (text) => text || "N/A",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text) => text || "N/A",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      render: (text) => {
        if (!text) return "N/A";
        return text === "MALE" ? "Nam" : text === "FEMALE" ? "Nữ" : "Khác";
      },
    },
    {
      title: "Ngày sinh",
      dataIndex: "dateOfBirth",
      key: "dateOfBirth",
      render: (date: string) => (date ? formatDate(date) : "N/A"),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status: TenantStatus) => (
        <Tag
          color={status === TenantStatus.ACTIVE ? "success" : "error"}
          style={{ borderRadius: 6 }}
        >
          {status === TenantStatus.ACTIVE
            ? "Đang hoạt động"
            : "Ngừng hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => formatDateTime(date),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: "right",
      align: "center",
      width: 180,
      render: (_, record: Tenant) => (
        <Space size="middle">
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              icon={<EyeOutlined style={{ color: "#137fdeff" }} />}
              onClick={() => detailModalRef.current?.handleOpen(record)}
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined style={{ color: "#faad14" }} />}
              onClick={() => editModalRef.current?.handleOpen(record)}
            />
          </Tooltip>
          <Tooltip
            title={
              record.status === TenantStatus.ACTIVE
                ? "Ngừng hoạt động"
                : "Kích hoạt"
            }
          >
            <Popconfirm
              title="Xác nhận thay đổi trạng thái?"
              onConfirm={() => handleUpdateStatus(record.id, record.status)}
            >
              <Button
                type="text"
                icon={
                  record.status === TenantStatus.ACTIVE ? (
                    <PauseOutlined style={{ color: "#ff4d4f" }} />
                  ) : (
                    <PlayCircleOutlined style={{ color: "#52c41a" }} />
                  )
                }
              />
            </Popconfirm>
          </Tooltip>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa khách thuê này?"
            description="Hành động này không thể hoàn tác."
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa">
              <Button
                type="text"
                icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="tenant-page" style={{ padding: "24px" }}>
      {/* Bộ lọc */}
      <Card className="mb-4 shadow-sm border-0 rounded-2xl">
        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} md={8} lg={10}>
            <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
              Tìm kiếm
            </p>
            <Input
              placeholder="Tìm kiếm tên, số điện thoại, CMND..."
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              value={filters.search}
              className="w-full h-12 rounded-2xl border-slate-100 shadow-sm"
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={14}>
            <Space size="middle" className="h-12 flex items-end">
              <Button
                type={showAdvancedFilters ? "primary" : "default"}
                icon={<FilterOutlined />}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Bộ lọc nâng cao
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Làm mới
              </Button>
            </Space>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Trạng thái
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn trạng thái"
                  value={filters.status || undefined}
                  onChange={(val) => setFilters({ ...filters, status: val })}
                  allowClear
                >
                  <Select.Option value={TenantStatus.ACTIVE}>
                    Đang hoạt động
                  </Select.Option>
                  <Select.Option value={TenantStatus.INACTIVE}>
                    Ngừng hoạt động
                  </Select.Option>
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Giới tính
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn giới tính"
                  value={filters.gender || undefined}
                  onChange={(val) => setFilters({ ...filters, gender: val })}
                  allowClear
                >
                  <Select.Option value="MALE">Nam</Select.Option>
                  <Select.Option value="FEMALE">Nữ</Select.Option>
                  <Select.Option value="OTHER">Khác</Select.Option>
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Thời gian tạo
                </p>
                <RangePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.createdAt}
                  onChange={(val) => setFilters({ ...filters, createdAt: val })}
                />
              </Col>
            </>
          )}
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
              Danh sách khách thuê
            </Title>
            <Space>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                style={{ background: "#52c41a", borderColor: "#52c41a" }}
              >
                Xuất file excel
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => createModalRef.current?.handleOpen()}
                style={{ background: "#137fdeff", borderColor: "#137fdeff" }}
              >
                Thêm khách thuê
              </Button>
            </Space>
          </div>
        }
        style={{
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
          style={{ borderRadius: "8px" }}
        />

        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={({ page, limit }) => fetchTenants(page, limit)}
        />
      </Card>

      <TenantCreateModal ref={createModalRef} onSuccess={fetchTenants} />
      <TenantEditModal ref={editModalRef} onSuccess={fetchTenants} />
      <TenantModalDetail ref={detailModalRef} />
    </div>
  );
};

export default TenantPage;
