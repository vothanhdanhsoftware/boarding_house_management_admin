import React, { useEffect, useState } from "react";
import { Steps, Flex, Form, Spin } from "antd";
import { TenantStep } from "./TenantStep";
import type { Tenant } from "../../types/tenant";
import { tenantApi } from "../../api/tenant.api";

export const ContractCreate: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  const [form] = Form.useForm();

  useEffect(() => {
    const loadTenants = async () => {
      try {
        setIsLoading(true);
        const res = await tenantApi.getTenants();
        setTenants(res.data);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTenants();
  }, []);

  const handleSelectTenant = (id: number) => {
    const tenant = tenants.find((item) => item.id === id);

    if (tenant) {
      setSelectedTenant(tenant);
    }
  };

  const onChange = (value: number) => {
    console.log("onChange", value);
    setCurrent(value);
  };

  const items = [
    {
      title: "Khách thuê",
      content: "Bước 1",
    },
    {
      title: "Phòng và dịch vụ",
      content: "Bước 2",
    },
    {
      title: "Xem lại hợp đồng",
      content: "Bước 3",
    },
  ];

  const renderStep = () => {
    switch (current) {
      case 0:
        return (
          <Spin spinning={isLoading}>
            <TenantStep
              tenants={tenants}
              selectedTenant={selectedTenant}
              onSelect={handleSelectTenant}
              form={form}
              onNext={() => setCurrent(current + 1)}
              onBack={() => setCurrent(current - 1)}
              isFirstStep={true}
            />
          </Spin>
        );
      case 1:
        return <div>Phòng và dịch vụ</div>;
      case 2:
        return <div>Xem lại hợp đồng</div>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="text-center mb-10">
        <h1
          className="text-4xl font-bold text-[#0f2240]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Tạo Hợp Đồng Thuê Nhà
        </h1>
        <p className="text-gray-600 mt-2">
          Quản lý nhà trọ — Điền thông tin theo từng bước
        </p>
      </div>

      <Flex vertical gap={32}>
        <Steps current={current} items={items} onChange={onChange} />

        <div className="mt-3 bg-white p-8 rounded-lg shadow-sm border border-gray-200">
          {renderStep()}
        </div>
      </Flex>
    </div>
  );
};
