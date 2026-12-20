import React from "react";
import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import type { Service, ServiceType, ServiceUnit } from "../../../types/service";
import { ServiceActions, type ServiceListProps } from "./ServiceActions";
import { SERVICE_TYPE_CONFIG, SERVICE_UNIT_CONFIG } from "../constants";

interface ServiceTableProps extends ServiceListProps {
  currentPage: number;
  pageSize: number;
  total: number;
}

export const ServiceTable: React.FC<ServiceTableProps> = ({
  services,
  loading,
  currentPage,
  pageSize,
  total,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  const columns: ColumnsType<Service> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      fixed: "left",
      render: (_, __, index) => total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Tên dịch vụ",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: "Loại dịch vụ",
      dataIndex: "type",
      key: "type",
      render: (type: ServiceType) => {
        const cfg = SERVICE_TYPE_CONFIG[type];
        return <Tag color={cfg?.color || "blue"}>{cfg?.label || type}</Tag>;
      },
    },
    {
      title: "Đơn giá",
      dataIndex: "unitPrice",
      key: "unitPrice",
      render: (price: number | string) =>
        new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(Number(price || 0)),
    },
    {
      title: "Đơn vị",
      dataIndex: "unit",
      key: "unit",
      render: (unit: ServiceUnit) => (
        <Tag>{SERVICE_UNIT_CONFIG[unit]?.label || unit}</Tag>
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
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      render: (text?: string) => text || "Chưa có mô tả",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date?: string) =>
        date ? dayjs(date).format("DD/MM/YYYY HH:mm:ss") : "N/A",
    },
    {
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date?: string) =>
        date ? dayjs(date).format("DD/MM/YYYY HH:mm:ss") : "N/A",
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: "right",
      render: (_, record: Service) => (
        <ServiceActions
          service={record}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={services}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
};
