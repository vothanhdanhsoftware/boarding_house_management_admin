import { Card, Descriptions, Empty, Skeleton } from "antd";
import { formatDate } from "../../../utils/dataFormat";
import { StaffActions, StaffPositionTag, StaffStatusTag, type StaffListProps } from "./StaffControls";

export function StaffGrid({ staffs, loading, onView, onEdit, onUpdateStatus }: StaffListProps) {
  if (loading) return <Skeleton active />;
  if (!staffs.length) return <Empty description="Không tìm thấy nhân viên" />;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 pb-4">
      {staffs.map((staff) => (
        <Card
          key={staff.id}
          size="small"
          title={<span title={staff.fullName}>{staff.fullName}</span>}
          extra={<StaffStatusTag status={staff.status} />}
        >
          <Descriptions
            size="small"
            column={1}
            items={[
              { key: "position", label: "Chức vụ", children: <StaffPositionTag position={staff.position} /> },
              { key: "phone", label: "Số điện thoại", children: staff.phone || "N/A" },
              { key: "startDate", label: "Ngày bắt đầu làm", children: formatDate(staff.startDate) },
            ]}
          />
          <div className="mt-3 flex justify-end border-t border-slate-100 pt-2">
            <StaffActions staff={staff} onView={onView} onEdit={onEdit} onUpdateStatus={onUpdateStatus} />
          </div>
        </Card>
      ))}
    </div>
  );
}
