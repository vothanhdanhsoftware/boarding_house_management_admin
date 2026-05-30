import React from "react";
import { Card, Table, Button, Typography, Tag, Empty } from "antd";
import { TeamOutlined, PlusOutlined } from "@ant-design/icons";
import { Avatar } from "antd";
import dayjs from "dayjs";
import type { CoTenant } from "../../../types/contract";

const { Text } = Typography;

interface RoommatesCardProps {
  coTenants: CoTenant[];
  onAdd: () => void;
}

const roommateColumns = [
  {
    title: "Họ và tên",
    dataIndex: "fullName",
    key: "fullName",
    render: (text: string) => <Text strong>{text}</Text>,
  },
  {
    title: "Số điện thoại",
    dataIndex: "phone",
    key: "phone",
    render: (phone: string) => phone || <Text type="secondary">-</Text>,
  },
  {
    title: "Số CCCD",
    dataIndex: "idNumber",
    key: "idNumber",
    render: (id: string) => id ? <Text copyable>{id}</Text> : <Text type="secondary">-</Text>,
  },
  {
    title: "Ngày sinh",
    dataIndex: "dateOfBirth",
    key: "dateOfBirth",
    render: (dob: string) => dob ? dayjs(dob).format("DD/MM/YYYY") : "-",
  },
  {
    title: "Giới tính",
    dataIndex: "gender",
    key: "gender",
    render: (gender: string) => {
      if (["MALE", "Nam", "nam"].includes(gender)) return <Tag color="blue">Nam</Tag>;
      if (["FEMALE", "Nữ", "nữ"].includes(gender)) return <Tag color="pink">Nữ</Tag>;
      return gender ? <Tag>{gender}</Tag> : <Text type="secondary">-</Text>;
    },
  },
];

const RoommatesCard: React.FC<RoommatesCardProps> = ({ coTenants, onAdd }) => {
  return (
    <Card
      bordered={false}
      className="rounded-3xl shadow-sm border border-gray-50 p-2"
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar size="large" icon={<TeamOutlined />} className="bg-indigo-50 text-indigo-500" />
            <div>
              <span className="font-extrabold text-[#0f2240] text-base">Thành viên ở ghép</span>
              <span className="text-xs text-gray-400 font-medium block">Danh sách người ở cùng phòng</span>
            </div>
          </div>
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={onAdd}
            className="rounded-lg hover:border-indigo-400 hover:text-indigo-600"
          >
            Thêm người
          </Button>
        </div>
      }
    >
      {coTenants.length === 0 ? (
        <Empty 
          description="Chưa có thành viên ở ghép nào" 
          className="py-8"
        />
      ) : (
        <Table
          columns={roommateColumns}
          dataSource={coTenants}
          rowKey="id"
          pagination={false}
          size="small"
          className="modern-table border border-gray-100 rounded-xl overflow-hidden"
        />
      )}
    </Card>
  );
};

export default RoommatesCard;