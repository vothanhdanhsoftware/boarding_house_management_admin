import { AppstoreOutlined, TableOutlined } from "@ant-design/icons";
import { Card, Flex, message, Segmented, Typography } from "antd";
import { UserStatus, UserStatusLabel, type User } from "../../types/user";
import {
  UserDetailModal,
  type UserDetailModalRef,
  UserFilter,
  type UserFilters,
  UserGrid,
  UserTable,
} from "./components";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { StatusSummaryCards } from "../../components/common/StatusSummaryCards";
import { useState, useRef } from "react";
import { userApi } from "../../api/user.api";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;

export const UserPage: React.FC = () => {
  const [view, setView] = useState<"table" | "grid">("table");
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    roleName: undefined,
    isActive: undefined,
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const detailModalRef = useRef<UserDetailModalRef>(null);

  const { data: users, isLoading: loading } = useQuery({
    queryKey: ["users", "list", pagination, filters],
    queryFn: () => userApi.getUsers({
      page: pagination.current,
      limit: pagination.pageSize,
      ...filters,
    }),
  });
  const data = users?.data ?? [];
  const total = users?.total ?? 0;
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["users", "summary"],
    queryFn: userApi.getSummary,
  });

  const changeFilters = (values: Partial<UserFilters>) => {
    setFilters((prev) => ({ ...prev, ...values }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const selectedStatus = filters.isActive === undefined ? undefined : filters.isActive ? "ACTIVE" : "INACTIVE";
  const handleSelectStatus = (status?: keyof typeof UserStatus) =>
    changeFilters({ isActive: status && UserStatus[status] });

  // Reset filter
  const handleResetFilters = () => {
    changeFilters({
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
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error(error);
    }
  };

  const handleView = (user: User) => detailModalRef.current?.handleView(user);

  return (
    <div className="user-page">
      <StatusSummaryCards
        title="Tổng số người dùng"
        labels={UserStatusLabel}
        summary={summary}
        loading={summaryLoading}
        selected={selectedStatus}
        onSelect={handleSelectStatus}
      />
      <Flex vertical gap="middle">
        <UserFilter
          filters={filters}
          selectedStatus={selectedStatus}
          onFiltersChange={changeFilters}
          onSelectStatus={handleSelectStatus}
          onReset={handleResetFilters}
        />
        <Card
          title={
            <Flex align="center" justify="space-between" gap="small" wrap>
              <Title level={4} className="!m-0">Quản lý người dùng</Title>
              <Segmented<"table" | "grid">
                aria-label="Kiểu hiển thị danh sách người dùng"
                value={view}
                onChange={setView}
                options={[
                  { value: "table", icon: <TableOutlined />, label: <span className="sr-only">Bảng</span> },
                  { value: "grid", icon: <AppstoreOutlined />, label: <span className="sr-only">Lưới</span> },
                ]}
              />
            </Flex>
          }
        >
          {view === "table" ? (
            <UserTable
              users={data}
              loading={loading}
              currentPage={pagination.current}
              pageSize={pagination.pageSize}
              total={total}
              onView={handleView}
              onUpdateStatus={handleUpdateUserActive}
            />
          ) : (
            <UserGrid
              users={data}
              loading={loading}
              onView={handleView}
              onUpdateStatus={handleUpdateUserActive}
            />
          )}
          <Pagination
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onChange={({ page, limit }) => setPagination({ current: page, pageSize: limit })}
          />
        </Card>
      </Flex>

      <UserDetailModal modalRef={detailModalRef} />
    </div>
  );
};
