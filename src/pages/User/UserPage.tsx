import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  RoleType,
  UserStatus,
  UserStatusLabel,
  type User,
  type UserRole,
} from "../../types/user";
import {
  Button,
  Card,
  Col,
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
import { useEffect, useState, useRef } from "react";
import { userApi } from "../../api/user.api";
import { RoleColorMap } from "../../constants";
import { UserDetailModal, type UserDetailModalRef } from "./UserModalDetail";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;

export const UserPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<User[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    roleName: undefined as RoleType | undefined,
    isActive: undefined as boolean | undefined,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const detailModalRef = useRef<UserDetailModalRef>(null);

  const fetchUsers = async (
    page = pagination.current,
    limit = pagination.pageSize,
  ) => {
    setLoading(true);
    try {
      const res = await userApi.getUsers({
        page,
        limit,
        search: filters.search,
        isActive: filters.isActive,
        roleName: filters.roleName,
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
    fetchUsers(1);
  }, [filters.search, filters.roleName, filters.isActive]);

  // Reset filter
  const handleResetFilters = () => {
    setFilters({
      search: "",
      roleName: undefined,
      isActive: undefined,
    });
  };

  // Handle update user active
  const handleUpdateUserActive = async (id: number, isActive: boolean) => {
    try {
      await userApi.updateUserActive(id, isActive);
      message.success(
        isActive ? "Kích hoạt thành công" : "Ngừng hoạt động thành công",
      );
      fetchUsers();
    } catch (error) {
      console.error(error);
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      render: (_, __, index) => {
        return (
          pagination.total -
          (pagination.pageSize * (pagination.current - 1) + index)
        );
      },
    },
    {
      title: "Tên người dùng",
      dataIndex: "username",
      key: "username",
      fixed: "left",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Vai trò",
      dataIndex: "userRoles",
      key: "userRoles",
      render: (userRoles: UserRole[]) => (
        <Tag color={RoleColorMap[userRoles?.[0]?.role?.name]}>
          {userRoles?.[0]?.role?.description?.label}
        </Tag>
      ),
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
      fixed: "right",
      render: (_, record: User) => (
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
              onClick={() => {}}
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
              onClick={() => handleUpdateUserActive(record.id, false)}
            />
          )}
          {!record.isActive && (
            <Button
              type="text"
              icon={<PlayCircleOutlined />}
              title="Hoạt động"
              onClick={() => handleUpdateUserActive(record.id, true)}
            />
          )}

          <Popconfirm
            title="Bạn có chắc chắn muốn xóa người dùng này?"
            onConfirm={() => {}}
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
    <div className="user-page">
      {/* Bộ lọc */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="Tìm kiếm tên người dùng, email, số điện thoại"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn vai trò"
              value={filters.roleName}
              onChange={(value) => setFilters({ ...filters, roleName: value })}
              allowClear
            >
              {Object.entries(RoleType).map(([key, value]) => (
                <Select.Option key={key} value={key}>
                  {value}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn trạng thái"
              value={filters.isActive}
              onChange={(value) => setFilters({ ...filters, isActive: value })}
              allowClear
            >
              {Object.entries(UserStatus).map(([key, value]) => (
                <Select.Option key={key} value={value}>
                  {UserStatusLabel[key]}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Space>
              <Button
                icon={<FilterOutlined />}
                type="primary"
                onClick={() => {}}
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
              Quản lý người dùng
            </Title>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={data.length}
          onChange={({ page, limit }) => {
            setPagination((prev) => ({
              ...prev,
              current: page,
              pageSize: limit,
            }));
          }}
        />
      </Card>

      <UserDetailModal modalRef={detailModalRef} />
    </div>
  );
};
