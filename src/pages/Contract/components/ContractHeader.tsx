import {
  PlusOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { ContractStatus, type Contract } from "../../../types/contract";
import { Button, Card, Typography } from "antd";

const { Title, Text } = Typography;

interface ContractHeaderProps {
  contracts: Contract[];
  total: number;
}

export const ContractHeader = ({ contracts, total }: ContractHeaderProps) => {
  const navigate = useNavigate();

  const stats = [
    {
      label: "Tổng hợp đồng",
      icon: <FileTextOutlined />,
      color: "indigo",
      value: total,
    },
    {
      label: "Đang hiệu lực",
      icon: <CheckCircleOutlined />,
      color: "green",
      value: contracts.filter((c) => c.status === ContractStatus.ACTIVE).length,
    },
    {
      label: "Chờ kích hoạt",
      icon: <ClockCircleOutlined />,
      color: "orange",
      value: contracts.filter((c) => c.status === ContractStatus.PENDING)
        .length,
    },
    {
      label: "Cần xử lý",
      icon: <ExclamationCircleOutlined />,
      color: "rose",
      value: 0,
    },
  ];

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="flex-1">
          <Title
            level={1}
            className="!mb-2 !text-2xl sm:!text-3xl !font-black text-[#0f2240]"
          >
            Hợp Đồng Thuê Nhà
          </Title>

          <Text className="text-gray-500 text-sm sm:text-lg">
            Quản lý danh sách hợp đồng trong hệ thống
          </Text>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate("/admin/contracts/create")}
          className="h-12 rounded-2xl"
        >
          Tạo hợp đồng mới
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <Card key={i} bordered={false} className="rounded-3xl shadow-sm">
            <div className="flex items-center gap-5">
              <div
                className={`w-14 h-14 rounded-2xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-500 text-2xl`}
              >
                {stat.icon}
              </div>

              <div>
                <Text className="text-gray-400 block">{stat.label}</Text>

                <Title level={2} className="!m-0">
                  {stat.value}
                </Title>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
};
