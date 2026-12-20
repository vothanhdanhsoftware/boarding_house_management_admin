import { Modal, Descriptions, Button, Divider } from "antd";
import { CloseOutlined, UserOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { staffApi } from "../../../api/staff.api";
import type { Staff } from "../../../types/staff";
import { StaffPositionTag, StaffStatusTag } from "./StaffControls";
import { formatDate, formatDateTime } from "../../../utils/dataFormat";

interface StaffDetailModalProps {
  staff: Staff;
  onCancel: () => void;
}

export function StaffDetailModal({ staff, onCancel }: StaffDetailModalProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["staffs", "detail", staff.id],
    queryFn: () => staffApi.getStaffById(staff.id),
  });

  return (
    <Modal
      open
      onCancel={onCancel}
      width={720}
      className="!top-10"
      loading={isLoading}
      classNames={{ body: "p-0" }}
      footer={null}
      closable={false}
    >
      <div className="flex items-center justify-between bg-gradient-to-br from-[#1d3557] to-[#457b9d] px-7 py-5">
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg bg-white/15 px-2 py-1.5">
            <UserOutlined className="text-lg text-white" />
          </div>
          <div>
            <div className="mb-0.5 text-base text-white/70">Hồ sơ nhân viên</div>
            <div className="text-base font-semibold text-white">
              {data?.fullName ?? "Nhân viên"}
            </div>
          </div>
        </div>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onCancel}
          aria-label="Đóng"
          className="!text-white/80"
        />
      </div>

      {/* BODY */}
      <div className="px-7 py-6">
        <Descriptions
          bordered
          column={2}
          size="middle"
          classNames={{ label: "w-[140px] font-semibold text-gray-700" }}
        >
          <Descriptions.Item label="Họ và tên" span={12}>
            {data?.fullName}
          </Descriptions.Item>
          <Descriptions.Item label="Số điện thoại" span={1}>
            {data?.phone || "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="CCCD/CMND" span={1}>
            {data?.idNumber || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày sinh" span={1}>
            {data?.dateOfBirth
              ? formatDate(data.dateOfBirth.toString())
              : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Giới tính" span={1}>
            {data?.gender || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Chức vụ" span={1}>
            {data && <StaffPositionTag position={data.position} />}
          </Descriptions.Item>

          <Descriptions.Item label="Trạng thái" span={2}>
            {data && <StaffStatusTag status={data.status} />}
          </Descriptions.Item>

          <Descriptions.Item label="Địa chỉ" span={2}>
            {data?.address || "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày vào làm" span={1}>
            {data?.startDate ? formatDate(data.startDate.toString()) : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày kết thúc" span={2}>
            {data?.endDate ? formatDate(data.endDate.toString()) : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Ghi chú" span={2}>
            {data?.note || (
              <span className="text-neutral-400">Không có ghi chú</span>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày tạo" span={1}>
            {data?.createdAt
              ? formatDateTime(data.createdAt.toString())
              : "N/A"}
          </Descriptions.Item>
        </Descriptions>
      </div>

      {/* FOOTER */}
      <Divider className="!m-0" />
      <div className="flex justify-end bg-neutral-50 px-7 py-3.5">
        <Button
          icon={<CloseOutlined />}
          onClick={onCancel}
          className="h-[38px] rounded-lg px-6 font-medium"
        >
          Đóng
        </Button>
      </div>
    </Modal>
  );
}
