import React from "react";
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Empty,
  Flex,
  Form,
  Grid,
  Select,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  GroupOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { Tenant } from "../../../../types/tenant";
import { formatDate } from "../../../../utils/dataFormat";

const { Title, Text } = Typography;

interface TenantsStepProps {
  tenants: Tenant[];
  selectedTenant: Tenant | null;
  onSelect: (id: number) => void;
  onNext: () => void;
  onBack: () => void;
  isFirstStep?: boolean;
}

const GENDER_LABEL: Record<string, string> = {
  MALE: "Nam",
  FEMALE: "Nữ",
};

const GENDER_COLOR: Record<string, string> = {
  MALE: "blue",
  FEMALE: "magenta",
};

export const TenantStep: React.FC<TenantsStepProps> = ({
  tenants,
  selectedTenant,
  onSelect,
  onNext,
  onBack,
  isFirstStep = false,
}) => {
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();

  const tenantOptions = tenants.map((t) => ({
    value: t.id,
    title: `${t.fullName} - ${t.phone}`,
    label: (
      <Flex align="center" gap={8}>
        <Avatar
          size={28}
          style={{ backgroundColor: token.colorPrimary, flexShrink: 0 }}
        >
          {t.fullName?.charAt(0).toUpperCase()}
        </Avatar>
        <div className="leading-tight">
          <div className="font-medium">{t.fullName}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t.phone}
          </Text>
        </div>
      </Flex>
    ),
  }));

  const gender = selectedTenant?.gender;

  return (
    <Flex vertical gap={20}>
      <Flex align="center" gap={12}>
        <Avatar
          shape="square"
          size={40}
          icon={<UserOutlined />}
          style={{
            backgroundColor: token.colorPrimaryBg,
            color: token.colorPrimary,
          }}
        />
        <div>
          <Title level={5} style={{ margin: 0 }}>
            Chọn khách thuê
          </Title>
          <Text type="secondary">
            Chọn khách thuê từ danh sách để xem thông tin
          </Text>
        </div>
      </Flex>

      <Form.Item label="Tìm kiếm khách thuê" style={{ marginBottom: 0 }}>
        <Select
          size="large"
          showSearch
          placeholder="Nhập tên hoặc số điện thoại"
          value={selectedTenant?.id}
          onChange={onSelect}
          options={tenantOptions}
          optionLabelProp="title"
          filterOption={(input, option) =>
            String(option?.title ?? "")
              .toLowerCase()
              .includes(input.toLowerCase())
          }
        />
      </Form.Item>

      <Card
        size="small"
        title="Thông tin khách thuê"
        extra={selectedTenant ? <Tag color="blue">ID: #{selectedTenant.id}</Tag> : null}
      >
        {selectedTenant ? (
          <Descriptions
            column={screens.md ? 2 : 1}
            bordered
            size="small"
            className="balanced-descriptions"
            styles={{
              label: { width: 170, whiteSpace: "nowrap" },
            }}
            items={[
              {
                key: "fullName",
                label: (
                  <Space>
                    <UserOutlined /> Họ và tên
                  </Space>
                ),
                children: selectedTenant.fullName,
              },
              {
                key: "phone",
                label: (
                  <Space>
                    <PhoneOutlined /> Số điện thoại
                  </Space>
                ),
                children: <Text copyable>{selectedTenant.phone}</Text>,
              },
              {
                key: "idNumber",
                label: (
                  <Space>
                    <IdcardOutlined /> CCCD / CMND
                  </Space>
                ),
                children: selectedTenant.idNumber || "Chưa cập nhật",
              },
              {
                key: "email",
                label: (
                  <Space>
                    <MailOutlined /> Email
                  </Space>
                ),
                children: selectedTenant.email || "Chưa cập nhật",
              },
              {
                key: "dateOfBirth",
                label: (
                  <Space>
                    <CalendarOutlined /> Ngày sinh
                  </Space>
                ),
                children: formatDate(selectedTenant.dateOfBirth),
              },
              {
                key: "gender",
                label: (
                  <Space>
                    <GroupOutlined /> Giới tính
                  </Space>
                ),
                children: gender ? (
                  <Tag color={GENDER_COLOR[gender] ?? "default"}>
                    {GENDER_LABEL[gender] ?? gender}
                  </Tag>
                ) : (
                  "Chưa cập nhật"
                ),
              },
              {
                key: "address",
                label: (
                  <Space>
                    <EnvironmentOutlined /> Địa chỉ thường trú
                  </Space>
                ),
                span: "filled",
                children: selectedTenant.address || "Chưa cập nhật",
              },
            ]}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Chưa chọn khách thuê"
          />
        )}
      </Card>

      <Flex justify="space-between" align="center" gap={12}>
        <Button
          icon={<ArrowLeftOutlined />}
          disabled={isFirstStep}
          onClick={onBack}
        >
          Quay lại
        </Button>
        <Button
          type="primary"
          icon={<ArrowRightOutlined />}
          iconPosition="end"
          disabled={!selectedTenant}
          onClick={onNext}
        >
          Tiếp theo
        </Button>
      </Flex>
    </Flex>
  );
};
