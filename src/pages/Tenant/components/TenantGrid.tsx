import { Card, Descriptions, Empty, Skeleton } from "antd";
import { TenantActions, TenantStatusTag, type TenantListProps } from "./TenantControls";

export function TenantGrid({ tenants, loading, onView, onEdit, onDelete, onUpdateStatus }: TenantListProps) {
  if (loading) return <Skeleton active />;
  if (!tenants.length) return <Empty description="Không tìm thấy khách thuê" />;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 pb-4">
      {tenants.map((tenant) => (
        <Card
          key={tenant.id}
          size="small"
          title={<span title={tenant.fullName}>{tenant.fullName}</span>}
          extra={<TenantStatusTag status={tenant.status} />}
        >
          <Descriptions
            size="small"
            column={1}
            items={[
              { key: "phone", label: "Số điện thoại", children: tenant.phone || "N/A" },
              { key: "email", label: "Email", children: <span className="break-all">{tenant.email || "N/A"}</span> },
              { key: "idNumber", label: "CMND/CCCD", children: tenant.idNumber || "N/A" },
            ]}
          />
          <div className="mt-3 flex justify-end border-t border-slate-100 pt-2">
            <TenantActions
              tenant={tenant}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onUpdateStatus={onUpdateStatus}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}
