import { HistoryOutlined } from "@ant-design/icons";
import { Button, Table, Tag, Tooltip, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Pagination } from "../../../components/Pagination/Pagination";
import {
  type AuditLog,
  AuditLogModule,
  AuditLogType,
} from "../../../types/auditLog";
import { formatDateTime } from "../../../utils/dataFormat";
import { ModuleLabel, TypeColor, TypeLabel } from "../constants";

const { Text } = Typography;

interface AuditLogTableProps {
  data: AuditLog[];
  loading: boolean;
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: ({ page, limit }: { page: number; limit: number }) => void;
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  data,
  loading,
  total,
  currentPage,
  pageSize,
  onPageChange,
}) => {
  const columns: ColumnsType<AuditLog> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      render: (_, __, index) => total - (currentPage - 1) * pageSize - index,
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date) => <Text>{formatDateTime(date)}</Text>,
    },
    {
      title: "Người thực hiện",
      dataIndex: "user",
      key: "user",
      width: 150,
      render: (user) => <Text strong>{user?.username || "N/A"}</Text>,
    },
    {
      title: "Hành động",
      dataIndex: "type",
      key: "type",
      width: 130,
      render: (type: AuditLogType) => (
        <Tag color={TypeColor[type]} style={{ borderRadius: "6px" }}>
          {TypeLabel[type] || type}
        </Tag>
      ),
    },
    {
      title: "Phân mục",
      dataIndex: "module",
      key: "module",
      width: 130,
      render: (module: AuditLogModule) => (
        <Tag color="cyan" style={{ borderRadius: "6px" }}>
          {ModuleLabel[module] || module}
        </Tag>
      ),
    },
    {
      title: "Nội dung",
      dataIndex: "message",
      key: "message",
      // render: (message) => <Text italic>{message}</Text>,
      render: (message) => (
        <div
          style={{
            maxWidth: 280,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
          title={message}
        >
          <Text italic>{message}</Text>
        </div>
      ),
    },
    {
      title: "Chi tiết",
      key: "details",
      width: 100,
      align: "center",
      render: () => (
        <Tooltip title="Xem chi tiết (Tính năng đang phát triển)">
          <Button type="text" icon={<HistoryOutlined />} disabled />
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={false}
        scroll={{ x: "max-content" }}
      />
      <Pagination
        currentPage={currentPage}
        pageSize={pageSize}
        total={total}
        onChange={onPageChange}
      />
    </>
  );
};
