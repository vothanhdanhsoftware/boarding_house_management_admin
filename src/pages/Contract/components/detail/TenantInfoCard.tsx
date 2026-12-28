import React from "react";
import { Avatar, Flex, Tag, Typography, theme } from "antd";
import {
  CalendarOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import type { Tenant } from "../../../../types/tenant";
import { getFullUrl } from "../../../../utils/helper";

const { Text } = Typography;

interface TenantInfoCardProps {
  tenant: Tenant | undefined;
  maxOccupants?: number;
}

export const TenantInfoCard: React.FC<TenantInfoCardProps> = ({
  tenant,
  maxOccupants,
}) => {
  const { token } = theme.useToken();

  const getGenderTag = (gender?: string) => {
    if (gender === "MALE" || gender === "Nam") {
      return (
        <Tag color="blue" className="!m-0">
          Nam
        </Tag>
      );
    }
    if (gender === "FEMALE" || gender === "Nữ") {
      return (
        <Tag color="magenta" className="!m-0">
          Nữ
        </Tag>
      );
    }
    return null;
  };

  const genderLabel =
    tenant?.gender === "MALE" || tenant?.gender === "Nam"
      ? "Nam"
      : tenant?.gender === "FEMALE" || tenant?.gender === "Nữ"
        ? "Nữ"
        : null;

  const fields: Array<{
    key: string;
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    fullRow?: boolean;
  }> = [
    {
      key: "phone",
      icon: <PhoneOutlined />,
      label: "Số điện thoại",
      value: tenant?.phone ? (
        <Text strong copyable>
          {tenant.phone}
        </Text>
      ) : (
        <Text type="secondary">Chưa cập nhật</Text>
      ),
    },
    {
      key: "idNumber",
      icon: <IdcardOutlined />,
      label: "Số CCCD / CMND",
      value: tenant?.idNumber ? (
        <Text strong copyable>
          {tenant.idNumber}
        </Text>
      ) : (
        <Text type="secondary">Chưa cập nhật</Text>
      ),
    },
    {
      key: "email",
      icon: <MailOutlined />,
      label: "Email",
      value: tenant?.email ? (
        <Text copyable>{tenant.email}</Text>
      ) : (
        <Text type="secondary">Chưa cập nhật</Text>
      ),
    },
    {
      key: "dateOfBirth",
      icon: <CalendarOutlined />,
      label: "Ngày sinh",
      value: tenant?.dateOfBirth ? (
        <Text strong>{dayjs(tenant.dateOfBirth).format("DD/MM/YYYY")}</Text>
      ) : (
        <Text type="secondary">Chưa cập nhật</Text>
      ),
    },
    {
      key: "gender",
      icon: <UserOutlined />,
      label: "Giới tính",
      value: genderLabel ? (
        <Text strong>{genderLabel}</Text>
      ) : (
        <Text type="secondary">Chưa cập nhật</Text>
      ),
    },
    {
      key: "maxOccupants",
      icon: <TeamOutlined />,
      label: "Số người tối đa",
      value: maxOccupants ? (
        <Text strong>{maxOccupants} người</Text>
      ) : (
        <Text type="secondary">Theo sức chứa phòng</Text>
      ),
    },
    {
      key: "address",
      icon: <EnvironmentOutlined />,
      label: "Địa chỉ thường trú",
      fullRow: true,
      value:
        tenant?.permanentAddress || tenant?.address ? (
          <Text>{tenant.permanentAddress || tenant.address}</Text>
        ) : (
          <Text type="secondary">Chưa cập nhật địa chỉ thường trú</Text>
        ),
    },
  ];

  return (
    <div>
      {/* Profile Banner */}
      <Flex
        align="center"
        justify="space-between"
        wrap
        gap={12}
        className="mb-5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5"
      >
        <Flex align="center" gap={12}>
          <Avatar
            size={46}
            src={tenant?.avatarUrl ? getFullUrl(tenant.avatarUrl) : undefined}
            icon={!tenant?.fullName ? <UserOutlined /> : undefined}
            style={{
              backgroundColor: token.colorPrimary,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {tenant?.fullName?.charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <Flex align="center" gap={8} wrap>
              <span className="text-base font-bold text-slate-800">
                {tenant?.fullName || "Chưa có tên khách thuê"}
              </span>
              <Tag color="processing" className="!m-0">
                Người đại diện hợp đồng
              </Tag>
              {getGenderTag(tenant?.gender)}
            </Flex>
            <Text type="secondary" className="mt-0.5 block text-xs">
              Chịu trách nhiệm chính về thanh toán và điều khoản thuê phòng
            </Text>
          </div>
        </Flex>

        {tenant?.id && (
          <Tag color="default" className="!m-0 font-mono">
            Mã KH: #{tenant.id}
          </Tag>
        )}
      </Flex>

      {/* Flat Key-Value Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-4 px-1">
        {fields.map((field) => (
          <div
            key={field.key}
            className={
              field.fullRow ? "sm:col-span-2 xl:col-span-3 pt-1" : "min-w-0"
            }
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              {field.icon}
              <span>{field.label}</span>
            </div>
            <div className="mt-1 break-words text-sm text-slate-800">
              {field.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
