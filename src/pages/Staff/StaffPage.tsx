import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  message,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useRef, useState } from "react";
import { staffApi } from "../../api/staff.api";
import {
  StaffPositionLabel,
  StaffStatus,
  StaffStatusLabel,
  type Staff,
} from "../../types/staff";
import { StaffColorMap, StaffStatusColorMap } from "../../constants";
import { StaffCreateModal, type StaffCreateModalRef } from "./StaffCreateModal";
import { StaffDetailModal, type StaffDetailModalRef } from "./StaffModalDetail";
import { StaffEditModal, type StaffEditModalRef } from "./StaffEditModal";
import { formatDate, formatDateTime } from "../../utils/dataFormat";
import { useDebounce } from "../../hooks/useDebounce";

const { Title } = Typography;

export const StaffPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const createModalRef = useRef<StaffCreateModalRef>(null);
  const detailModalRef = useRef<StaffDetailModalRef>(null);
  const editModalRef = useRef<StaffEditModalRef>(null);
  const [data, setData] = useState<Staff[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    position: "",
    startDate: null,
    endDate: null,
  });
  const debounceSearch = useDebounce(filters.search, 500);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchStaffs = async (
    page = pagination.current,
    limit = pagination.pageSize,
  ) => {
    setLoading(true);
    try {
      const res = await staffApi.getStaff({
        page,
        limit,
        search: debounceSearch,
        status: filters.status || undefined,
        position: filters.position || undefined,
        startDate: filters.startDate?.toISOString() || undefined,
        endDate: filters.endDate?.toISOString() || undefined,
      });
      setData(res.data);
      setPagination((prev) => ({
        ...prev,
        current: res.page,
        total: res.total,
        pageSize: res.limit,
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffs(1);
  }, [
    debounceSearch,
    filters.status,
    filters.position,
    filters.startDate,
    filters.endDate,
  ]);

  // Reset filter
  const handleResetFilters = () => {
    setFilters({
      search: "",
      status: "",
      position: "",
      startDate: null,
      endDate: null,
    });
  };

  // Handle update user active
  const handleUpdateStatus = async (id: number, status: StaffStatus) => {
    try {
      await staffApi.updateStaffStatus(id, status);
      message.success("Cập nhật trạng thái thành công");
      fetchStaffs();
    } catch (error) {
      console.error(error);
      message.error("Cập nhật trạng thái thất bại");
    }
  };

  const columns: ColumnsType<Staff> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      render: (text, record, index) => <strong>{`#${index + 1}`}</strong>,
    },
    {
      title: "Tên nhân viên",
      dataIndex: "fullName",
      key: "fullName",
      fixed: "left",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "CCCD",
      dataIndex: "idNumber",
      key: "idNumber",
      render: (text) => text || "N/A",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (text) => text || "N/A",
    },
    {
      title: "Ngày sinh",
      dataIndex: "dateOfBirth",
      key: "dateOfBirth",
      render: (date: string) => formatDate(date) || "N/A",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      render: (text) => text || "N/A",
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
      render: (text) => text || "N/A",
    },
    {
      title: "Chức vụ",
      dataIndex: "position",
      key: "position",
      render: (text) => <Tag color={StaffColorMap[text]}>{text}</Tag>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: StaffStatus) => (
        <Tag color={StaffStatusColorMap[status]}>
          {StaffStatusLabel[status]}
        </Tag>
      ),
    },
    {
      title: "Ngày bắt đầu làm",
      dataIndex: "startDate",
      key: "startDate",
      render: (date: string) => formatDate(date),
    },
    {
      title: "Ngày kết thúc làm",
      dataIndex: "endDate",
      key: "endDate",
      render: (date: string) => formatDate(date),
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      render: (text) => text || "N/A",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => formatDateTime(date),
    },
    {
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date: string) => formatDateTime(date),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: "right",
      render: (_, record: Staff) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => {
              detailModalRef.current?.handleView(record);
            }}
          />
          {record.status && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              onClick={() => {
                editModalRef.current?.handleEdit(record);
              }}
            />
          )}
          {!record.status && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              disabled
            />
          )}

          {record.status === StaffStatus.ACTIVE && (
            <>
              <Popconfirm
                title="Bạn có chắc chắn muốn ngừng hoạt động nhân viên này?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.INACTIVE)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Ngừng hoạt động"
                />
              </Popconfirm>
              <Popconfirm
                title="Bạn có chắc chắn muốn cho nhân viên này nghỉ việc?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.RESIGNED)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Nghỉ việc"
                />
              </Popconfirm>
            </>
          )}
          {record.status === StaffStatus.INACTIVE && (
            <>
              <Popconfirm
                title="Bạn có chắc chắn muốn kích hoạt lại nhân viên này?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.ACTIVE)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PlayCircleOutlined />}
                  title="Hoạt động"
                />
              </Popconfirm>
              <Popconfirm
                title="Bạn có chắc chắn muốn cho nhân viên này nghỉ việc?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.RESIGNED)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Nghỉ việc"
                />
              </Popconfirm>
            </>
          )}
          {record.status === StaffStatus.RESIGNED && (
            <Button
              type="text"
              icon={<PauseOutlined />}
              disabled
              title="Đã nghỉ việc"
            />
          )}

          <Popconfirm
            title="Bạn có chắc chắn muốn xóa nhân viên này?"
            onConfirm={() =>
              handleUpdateStatus(record.id, StaffStatus.INACTIVE)
            }
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="text" icon={<DeleteOutlined />} title="Xóa" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="staff-page">
      {/* Bộ lọc */}
      <Card className="mb-4">
        <Row gutter={16} align="middle">
          <Col xs={24} sm={12} md={8} lg={8}>
            <Input
              placeholder="Tìm kiếm tên, CCCD, số điện thoại"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={4}>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn chức vụ"
              value={filters.position || undefined}
              onChange={(val) => setFilters({ ...filters, position: val })}
              allowClear
            >
              {Object.entries(StaffPositionLabel).map(([key, value]) => (
                <Select.Option key={key} value={key}>
                  {value}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={4}>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn trạng thái"
              value={filters.status || undefined}
              onChange={(val) => setFilters({ ...filters, status: val })}
              allowClear
            >
              {Object.entries(StaffStatusLabel).map(([key, value]) => (
                <Select.Option key={key} value={key}>
                  {value}
                </Select.Option>
              ))}
            </Select>
          </Col>
          {/* Lọc ngày bắt đầu & ngày kết thúc */}
          <Col xs={24} sm={12} md={8} lg={4}>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Chọn ngày bắt đầu"
              value={filters.startDate || undefined}
              onChange={(val) => setFilters({ ...filters, startDate: val })}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={4}>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Chọn ngày kết thúc"
              value={filters.endDate || undefined}
              onChange={(val) => setFilters({ ...filters, endDate: val })}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={4} className="mt-4">
            <Space>
              <Button
                icon={<FilterOutlined />}
                onClick={() => fetchStaffs()}
                type="primary"
              >
                Lọc ({data.length})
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
              Quản lý nhân viên
            </Title>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                createModalRef.current?.handleOpen();
              }}
            >
              Thêm nhân viên
            </Button>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, current: page, pageSize }));
              fetchStaffs(page, pageSize);
            },
            position: ["bottomCenter"],
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>

      <StaffCreateModal ref={createModalRef} onSuccess={fetchStaffs} />
      <StaffDetailModal modalRef={detailModalRef} />
      <StaffEditModal ref={editModalRef} onSuccess={fetchStaffs} />
    </div>
  );
};
