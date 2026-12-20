import { Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Tenant, TenantStatus } from "../../../types/tenant";
import { formatDate, formatDateTime } from "../../../utils/dataFormat";
import { TenantActions, TenantStatusTag, type TenantListProps } from "./TenantControls";

interface TenantTableProps extends TenantListProps {
  currentPage: number;
  pageSize: number;
  total: number;
}

export function TenantTable({
  tenants,
  loading,
  currentPage,
  pageSize,
  total,
  onView,
  onEdit,
  onDelete,
  onUpdateStatus,
}: TenantTableProps) {
  const columns: ColumnsType<Tenant> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      render: (_, __, index: number) =>
        total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Họ và tên",
      dataIndex: "fullName",
      key: "fullName",
      render: (text: string) => (
        <Typography.Text strong>{text}</Typography.Text>
      ),
    },
    {
      title: "Số CMND/CCCD",
      dataIndex: "idNumber",
      key: "idNumber",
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
      render: (status: TenantStatus) => <TenantStatusTag status={status} />,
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
        <TenantActions
          tenant={record}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onUpdateStatus={onUpdateStatus}
        />
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={tenants}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
}
