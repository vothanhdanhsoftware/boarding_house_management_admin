import React from "react";
import { Button, Flex, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PlusOutlined, TeamOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { CoTenant } from "../../../../types/contract";

const { Text } = Typography;

interface RoommatesCardProps {
  coTenants: CoTenant[];
  onAdd: () => void;
}

const roommateColumns: ColumnsType<CoTenant> = [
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
    render: (phone?: string) =>
      phone ? <Text copyable>{phone}</Text> : <Text type="secondary">—</Text>,
  },
  {
    title: "Số CCCD",
    dataIndex: "idNumber",
    key: "idNumber",
    render: (id?: string) =>
      id ? <Text copyable>{id}</Text> : <Text type="secondary">—</Text>,
  },
  {
    title: "Ngày sinh",
    dataIndex: "dateOfBirth",
    key: "dateOfBirth",
    render: (dob?: string) =>
      dob ? dayjs(dob).format("DD/MM/YYYY") : <Text type="secondary">—</Text>,
  },
  {
    title: "Giới tính",
    dataIndex: "gender",
    key: "gender",
    align: "center",
    render: (gender?: string) => {
      if (gender && ["MALE", "Nam", "nam"].includes(gender)) {
        return (
          <Tag color="blue" className="!m-0">
            Nam
          </Tag>
        );
      }
      if (gender && ["FEMALE", "Nữ", "nữ"].includes(gender)) {
        return (
          <Tag color="magenta" className="!m-0">
            Nữ
          </Tag>
        );
      }
      return gender ? (
        <Tag className="!m-0">{gender}</Tag>
      ) : (
        <Text type="secondary">—</Text>
      );
    },
  },
  {
    title: "Ghi chú",
    dataIndex: "note",
    key: "note",
    render: (note?: string) => note || <Text type="secondary">—</Text>,
  },
];

export const RoommatesCard: React.FC<RoommatesCardProps> = ({
  coTenants,
  onAdd,
}) => {
  return (
    <div>
      <Flex
        align="center"
        justify="space-between"
        wrap
        gap={10}
        className="mb-3"
      >
        <Flex align="center" gap={8}>
          <TeamOutlined className="text-blue-600" />
          <span className="text-sm font-semibold text-slate-800">
            Thành viên ở ghép
          </span>
          <Tag color="blue" className="!m-0">
            {coTenants.length} người
          </Tag>
        </Flex>

        <Button
          type="primary"
          ghost
          size="small"
          icon={<PlusOutlined />}
          onClick={onAdd}
        >
          Thêm thành viên
        </Button>
      </Flex>

      {coTenants.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-4 text-center text-sm text-slate-400">
          Chưa có thành viên ở ghép nào trong hợp đồng này.
        </div>
      ) : (
        <Table
          columns={roommateColumns}
          dataSource={coTenants}
          rowKey="id"
          pagination={false}
          size="small"
          scroll={{ x: "max-content" }}
        />
      )}
    </div>
  );
};
