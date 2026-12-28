import React, { useState } from "react";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Button, Card, Empty, Flex, Skeleton, Tabs, Tag, Typography } from "antd";
import dayjs from "dayjs";
import type { AuditLog, AuditLogModule, AuditLogType } from "../../../types/auditLog";
import { ContractStatus, type Contract } from "../../../types/contract";
import { ModuleLabel, TypeColor, TypeLabel } from "../../ActivityLog/constants";

const { Title, Text } = Typography;

interface ContractAlertAndActivityCardProps {
  loadingContracts?: boolean;
  loadingLogs?: boolean;
  pendingContracts: Contract[];
  expiringContracts: Contract[];
  auditLogs: AuditLog[];
  onViewContract: (contractId: number) => void;
  onNavigate: (path: string) => void;
}

export const ContractAlertAndActivityCard: React.FC<
  ContractAlertAndActivityCardProps
> = ({
  loadingContracts,
  loadingLogs,
  pendingContracts,
  expiringContracts,
  auditLogs,
  onViewContract,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<"alerts" | "logs">("alerts");
  const alertCount = pendingContracts.length + expiringContracts.length;

  return (
    <Card
      className="h-full"
      title={
        <Flex align="center" justify="space-between" wrap gap={8}>
          <Title level={5} className="!m-0">
            Cảnh báo hợp đồng & hoạt động
          </Title>
          <Button
            type="link"
            size="small"
            icon={<ArrowRightOutlined />}
            iconPosition="end"
            onClick={() =>
              onNavigate(
                activeTab === "alerts"
                  ? "/admin/contracts/list"
                  : "/admin/activity-history",
              )
            }
            className="!px-0"
          >
            {activeTab === "alerts" ? "Tất cả hợp đồng" : "Xem lịch sử"}
          </Button>
        </Flex>
      }
      styles={{ body: { paddingTop: 6 } }}
    >
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as "alerts" | "logs")}
        items={[
          {
            key: "alerts",
            label: (
              <span className="flex items-center gap-1.5 font-medium">
                <WarningOutlined />
                <span>Cần chú ý</span>
                <Tag
                  color={alertCount > 0 ? "warning" : "success"}
                  className="!m-0"
                >
                  {alertCount}
                </Tag>
              </span>
            ),
            children: loadingContracts ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : alertCount === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-8 text-center">
                <CheckCircleOutlined className="mb-2 text-2xl text-emerald-500" />
                <div className="text-sm font-semibold text-slate-700">
                  Hợp đồng đang vận hành ổn định
                </div>
                <Text type="secondary" className="text-xs">
                  Không có hợp đồng chờ kích hoạt hoặc sắp hết hạn trong 30 ngày
                  tới.
                </Text>
              </div>
            ) : (
              <Flex vertical gap={8}>
                {pendingContracts.slice(0, 4).map((contract) => (
                  <div
                    key={`pending-${contract.id}`}
                    onClick={() => onViewContract(contract.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onViewContract(contract.id);
                      }
                    }}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
                  >
                    <div className="min-w-0">
                      <Flex align="center" gap={6} wrap>
                        <FileDoneOutlined className="text-amber-500" />
                        <Text strong className="font-mono text-xs">
                          {contract.contractNumber}
                        </Text>
                        <Text type="secondary" className="text-xs">
                          · Phòng {contract.room?.roomCode || `#${contract.roomId}`}
                        </Text>
                      </Flex>
                      <div className="mt-0.5 truncate text-xs text-slate-600">
                        {contract.tenant?.fullName || "Khách thuê"}
                      </div>
                    </div>
                    <Tag color="warning" className="!m-0 shrink-0">
                      {contract.status === ContractStatus.PENDING &&
                      !contract.tenantSignatureUrl
                        ? "Chờ ký tên"
                        : "Chờ kích hoạt"}
                    </Tag>
                  </div>
                ))}

                {expiringContracts.slice(0, 4).map((contract) => {
                  const daysLeft = dayjs(contract.endDate)
                    .endOf("day")
                    .diff(dayjs(), "day");
                  const isUrgent = daysLeft <= 7;
                  return (
                    <div
                      key={`expiring-${contract.id}`}
                      onClick={() => onViewContract(contract.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onViewContract(contract.id);
                        }
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition-colors hover:border-amber-300 hover:bg-amber-50/40"
                    >
                      <div className="min-w-0">
                        <Flex align="center" gap={6} wrap>
                          <WarningOutlined
                            className={
                              isUrgent ? "text-red-500" : "text-amber-500"
                            }
                          />
                          <Text strong className="font-mono text-xs">
                            {contract.contractNumber}
                          </Text>
                          <Text type="secondary" className="text-xs">
                            · Phòng{" "}
                            {contract.room?.roomCode || `#${contract.roomId}`}
                          </Text>
                        </Flex>
                        <div className="mt-0.5 truncate text-xs text-slate-600">
                          {contract.tenant?.fullName || "Khách thuê"} · Hết hạn{" "}
                          {dayjs(contract.endDate).format("DD/MM/YYYY")}
                        </div>
                      </div>
                      <Tag
                        color={isUrgent ? "error" : "warning"}
                        className="!m-0 shrink-0"
                      >
                        {daysLeft <= 0 ? "Hết hạn hôm nay" : `Còn ${daysLeft} ngày`}
                      </Tag>
                    </div>
                  );
                })}
              </Flex>
            ),
          },
          {
            key: "logs",
            label: (
              <span className="flex items-center gap-1.5 font-medium">
                <HistoryOutlined />
                <span>Hoạt động mới</span>
              </span>
            ),
            children: loadingLogs ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : auditLogs.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Chưa có nhật ký hoạt động"
              />
            ) : (
              <Flex vertical gap={8}>
                {auditLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                  >
                    <Flex
                      align="center"
                      justify="space-between"
                      gap={8}
                      className="mb-1"
                    >
                      <Flex align="center" gap={6} wrap>
                        {log.type && (
                          <Tag
                            color={TypeColor[log.type as AuditLogType]}
                            className="!m-0 text-[11px]"
                          >
                            {TypeLabel[log.type as AuditLogType] || log.type}
                          </Tag>
                        )}
                        {log.module && (
                          <Tag color="cyan" className="!m-0 text-[11px]">
                            {ModuleLabel[log.module as AuditLogModule] ||
                              log.module}
                          </Tag>
                        )}
                        <Text strong className="text-xs">
                          {log.user?.username || "Hệ thống"}
                        </Text>
                      </Flex>
                      <Text type="secondary" className="shrink-0 text-[11px]">
                        {dayjs(log.createdAt).fromNow()}
                      </Text>
                    </Flex>
                    <div className="line-clamp-1 text-xs text-slate-600" title={log.message}>
                      {log.message || "—"}
                    </div>
                  </div>
                ))}
              </Flex>
            ),
          },
        ]}
      />
    </Card>
  );
};
