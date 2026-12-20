import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useIsMobile } from "../../../hooks/useIsMobile";
import type { Staff } from "../../../types/staff";
import { formatDate, formatDateTime } from "../../../utils/dataFormat";
import { StaffActions, StaffPositionTag, StaffStatusTag, type StaffListProps } from "./StaffControls";

interface StaffTableProps extends StaffListProps {
  currentPage: number;
  pageSize: number;
  total: number;
}

export function StaffTable({
  staffs,
  loading,
  currentPage,
  pageSize,
  total,
  onView,
  onEdit,
  onUpdateStatus,
}: StaffTableProps) {
  const isMobile = useIsMobile();
  const columns: ColumnsType<Staff> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: isMobile ? undefined : "left",
      render: (_, __, index: number) =>
        total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Tên nhân viên",
      dataIndex: "fullName",
      key: "fullName",
      fixed: isMobile ? undefined : "left",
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
      render: (position: string) => <StaffPositionTag position={position} />,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: string) => <StaffStatusTag status={status} />,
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
      fixed: isMobile ? undefined : "right",
      render: (_, record: Staff) => (
        <StaffActions staff={record} onView={onView} onEdit={onEdit} onUpdateStatus={onUpdateStatus} />
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={staffs}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
}
