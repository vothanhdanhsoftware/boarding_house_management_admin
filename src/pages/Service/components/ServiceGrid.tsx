import { Card, Empty, Skeleton, Tag } from "antd";
import { formatCurrency } from "../../../utils/helper";
import { SERVICE_TYPE_CONFIG, SERVICE_UNIT_CONFIG } from "../constants";
import { ServiceActions, type ServiceListProps } from "./ServiceActions";

export function ServiceGrid({
  services,
  loading,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: ServiceListProps) {
  if (loading) return <Skeleton active />;
  if (!services.length) return <Empty description="Không tìm thấy dịch vụ" />;

  return (
    <div className="grid gap-4 pb-4 grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))]">
      {services.map((service) => {
        const type = SERVICE_TYPE_CONFIG[service.type];
        return (
          <Card
            key={service.id}
            size="small"
            title={<span title={service.name}>{service.name}</span>}
            extra={<Tag color={type?.color || "blue"}>{type?.label || service.type}</Tag>}
          >
            <div className="text-lg font-semibold text-emerald-600">
              {formatCurrency(Number(service.unitPrice || 0))}
              <span className="text-sm font-normal text-slate-500">
                {" / "}{SERVICE_UNIT_CONFIG[service.unit]?.label || service.unit}
              </span>
            </div>
            <div className="mt-1 truncate text-slate-600" title={service.description}>
              {service.description || "Chưa có mô tả"}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 pt-2">
              <Tag color={service.isActive ? "success" : "error"}>
                {service.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
              </Tag>
              <ServiceActions
                service={service}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleStatus={onToggleStatus}
              />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
