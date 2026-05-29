import { Card, Tag, Typography } from "antd";
import { Pagination } from "../../../components/Pagination/Pagination";
import {
  type AuditLog,
  AuditLogModule,
  AuditLogType,
} from "../../../types/auditLog";
import { formatDateTime } from "../../../utils/dataFormat";
import { ModuleLabel, TypeColor, TypeLabel } from "../constants";

const { Text } = Typography;

interface AuditLogCardListProps {
  data: AuditLog[];
  loading: boolean;
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: ({ page, limit }: { page: number; limit: number }) => void;
}

export const AuditLogCardList: React.FC<AuditLogCardListProps> = ({
  data,
  loading,
  total,
  currentPage,
  pageSize,
  onPageChange,
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 p-1">
        {data.map((log, index) => {
          const stt = total - (currentPage - 1) * pageSize - index;
          return (
            <Card
              key={log.id}
              className="rounded-2xl shadow-sm border border-slate-100"
              bodyStyle={{ padding: "12px 16px" }}
            >
              {/* Header: STT + time */}
              <div className="flex items-center justify-between mb-2">
                <Text type="secondary" className="text-md">
                  #{stt}
                </Text>
                <Text type="secondary" className="text-md">
                  {formatDateTime(log.createdAt)}
                </Text>
              </div>

              {/* Tags: action + module */}
              <div className="flex items-center gap-2 mb-2">
                <Tag
                  color={TypeColor[log.type as AuditLogType]}
                  style={{ borderRadius: "6px", margin: 0 }}
                >
                  {TypeLabel[log.type as AuditLogType] || log.type}
                </Tag>
                <Tag color="cyan" style={{ borderRadius: "6px", margin: 0 }}>
                  {ModuleLabel[log.module as AuditLogModule] || log.module}
                </Tag>
              </div>

              {/* User */}
              <div className="flex items-center gap-1 mb-1">
                <Text type="secondary" className="text-md">
                  Người thực hiện:
                </Text>
                <Text strong className="text-md">
                  {log.user?.username || "N/A"}
                </Text>
              </div>

              {/* Message */}
              {/* <Text italic className="text-md text-slate-600">
                {log.message}
              </Text> */}
              {/* <Text
                italic
                ellipsis={{
                  tooltip: log.message, // hover hiện full text
                }}
                style={{
                  maxWidth: 280,
                  display: "inline-block",
                }}
              >
                {log.message}
              </Text> */}
              <div
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
                title={log.message}
              >
                <Text italic className="text-md text-slate-600">
                  {log.message}
                </Text>
              </div>
            </Card>
          );
        })}
      </div>

      <Pagination
        currentPage={currentPage}
        pageSize={pageSize}
        total={total}
        onChange={onPageChange}
      />
    </>
  );
};
