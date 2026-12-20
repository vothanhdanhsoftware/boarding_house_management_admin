import React from "react";
import { Card, Descriptions, Avatar, Typography, Space } from "antd";
import { UserOutlined, PhoneOutlined, MailOutlined, IdcardOutlined, CalendarOutlined, EnvironmentOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Tenant } from "../../../types/tenant";

const { Text } = Typography;

interface TenantInfoCardProps {
  tenant: Tenant | undefined;
}

const TenantInfoCard: React.FC<TenantInfoCardProps> = ({ tenant }) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 p-2"
      title={
        <div className="flex items-center gap-2.5">
          <Avatar size="large" icon={<UserOutlined />} className="bg-indigo-50 text-indigo-500" />
          <div>
            <span className="font-extrabold text-[#0f2240] text-base">Thông tin khách thuê đại diện</span>
            <span className="text-xs text-gray-400 font-medium block">Đại diện ký hợp đồng</span>
          </div>
        </div>
      }
    >
      <Descriptions column={{ xs: 1, sm: 2 }} bordered={false} size="middle">
        <Descriptions.Item label={<Space><UserOutlined /> Họ và tên</Space>}>
          <Text strong>{tenant?.fullName}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><PhoneOutlined /> Điện thoại</Space>}>
          <Text strong>{tenant?.phone}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><MailOutlined /> Email</Space>}>
          <Text>{tenant?.email || "Chưa có"}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><IdcardOutlined /> Số CCCD</Space>}>
          <Text strong>{tenant?.idNumber || "Chưa có"}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><CalendarOutlined /> Ngày sinh</Space>}>
          <Text>{tenant?.dateOfBirth ? dayjs(tenant.dateOfBirth).format("DD/MM/YYYY") : "Chưa có"}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><UserOutlined /> Giới tính</Space>}>
          <Text>{tenant?.gender === "MALE" || tenant?.gender === "Nam" ? "Nam" : tenant?.gender === "FEMALE" || tenant?.gender === "Nữ" ? "Nữ" : "Chưa cập nhật"}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<Space><EnvironmentOutlined /> Địa chỉ</Space>} span={2}>
          <Text>{tenant?.address || "Chưa có"}</Text>
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};

export default TenantInfoCard;