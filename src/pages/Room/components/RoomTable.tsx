import React from "react";
import { Space, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import type { Room } from "../../../types/room";
import { RoomActions, RoomStatusSelect, type RoomListProps } from "./RoomControls";

interface RoomTableProps extends RoomListProps {
  currentPage: number;
  pageSize: number;
  total: number;
}

export const RoomTable: React.FC<RoomTableProps> = ({
  rooms,
  loading,
  currentPage,
  pageSize,
  total,
  onUpdateStatus,
  ...actions
}) => {
  const columns: ColumnsType<Room> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      width: 60,
      render: (_, __, index) => total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Mã phòng",
      dataIndex: "roomCode",
      key: "roomCode",
      render: (text: string) => (
        <Space>
          <span className="font-bold text-indigo-600">{text}</span>
        </Space>
      ),
    },
    {
      title: "Tên phòng",
      dataIndex: "name",
      key: "name",
      render: (text: string) => (
        <Space>
          <span className="font-bold text-indigo-600">{text}</span>
        </Space>
      ),
    },
    {
      title: "Tầng",
      dataIndex: "floor",
      key: "floor",
      align: "center",
      render: (floor: number) => <Tag color="cyan">Tầng {floor}</Tag>,
    },
    {
      title: "Trạng thái (Chọn để thay đổi)",
      dataIndex: "status",
      key: "status",
      render: (_, room) => <RoomStatusSelect room={room} onUpdateStatus={onUpdateStatus} />,
    },
    {
      title: "Giá thuê",
      dataIndex: "price",
      key: "price",
      render: (price: number) => (
        <span className="font-semibold text-emerald-600">
          {new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(price)}
        </span>
      ),
    },
    {
      title: "Tiền cọc",
      dataIndex: "deposit",
      key: "deposit",
      render: (deposit: number) => (
        <span className="font-semibold text-orange-500">
          {new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(deposit)}
        </span>
      ),
    },
    {
      title: "Diện tích",
      dataIndex: "area",
      key: "area",
      render: (area: number) => `${area} m²`,
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
      key: "capacity",
      render: (capacity: number) => `${capacity} người`,
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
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
      title: "Người tạo",
      dataIndex: "creator",
      key: "creator",
      render: (creator?: { username?: string }) => creator?.username || "N/A",
    },
    {
      title: "Người cập nhật",
      dataIndex: "updater",
      key: "updater",
      render: (updater?: { username?: string }) => updater?.username || "N/A",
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
      render: (_, room) => <RoomActions room={room} {...actions} />,
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={rooms}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
};
