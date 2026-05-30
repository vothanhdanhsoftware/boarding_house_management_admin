import type React from "react";
import { CalendarOutlined, DollarOutlined, HomeOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import type { Contract } from "../../../types/contract";
import { formatCurrency } from "../../../utils/helper";
import { Card, Tag, Typography } from "antd";
import dayjs from "dayjs";

const { Title, Text } = Typography;

interface ContractStatsProps {
    contract: Contract;
}

const ContractStats: React.FC<ContractStatsProps> = ({ contract }) => {
    const stats = [
        {
            label: "Phòng trọ",
            value: contract?.room?.roomCode || "N/A",
            icon: <HomeOutlined />,
            color: "indigo"
        },
        {
            label: "Giá thuê tháng",
            value: formatCurrency(contract.monthlyRent),
            icon: <DollarOutlined />,
            color: "green"
        },
        {
            label: "Tiền Đặt Cọc",
            value: formatCurrency(contract.depositAmount),
            icon: <SafetyCertificateOutlined />,
            color: "orange",
            tag: contract.depositPaid ? (
                <Tag color="success" className="rounded-full">Đã thu</Tag>
            ) : (
                <Tag color="warning" className="rounded-full">Chưa thu</Tag>
            ),
        },
        {
            label: "Thời hạn thuê",
            value: contract.durationMonths ? `${contract.durationMonths} tháng` : "N/A",
            icon: <CalendarOutlined />,
            subText: `Ngày vào: ${dayjs(contract.startDate).format("DD/MM/YYYY")}`,
            color: "rose"
        },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((item, index) => (
                <Card key={index} className="rounded-2xl shadow-sm border border-gray-100/50 hover:shadow-md transition-all flex flex-col justify-between"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[13px] font-bold text-gray-400 uppercase tracking-wider block">
                            {item.label}
                        </span>
                        <div className={`w-8 h-8 rounded-xl bg-${item.color}-50 text-${item.color}-500 flex items-center justify-center text-sm shrink-0`}>
                            {item.icon}
                        </div>
                    </div>
                    <div className="mt-auto">
                    <Title level={4} className="!m-0 !font-extrabold text-[#0f2240]">
                        {item.value}
                    </Title>
                    {item.subText && (
                        <Text
                            type="secondary"
                            className="text-xs mt-1 block font-medium"
                        >
                            {item.subText}
                        </Text>
                    )}
                    {item.tag && (<div className="mt-1.5">{item.tag}</div> )}
                    </div>
                </Card>
            ))}

        </div>
    )
}

export default ContractStats;
