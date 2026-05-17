// src/pages/Contract/TenantStep.tsx
import React from "react";
import {
  Form,
  Select,
  Input,
  Row,
  Col,
  type FormInstance,
  Tag,
  Button,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  IdcardOutlined,
  MailOutlined,
  EnvironmentOutlined,
  SearchOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  CalendarOutlined,
  GroupOutlined,
} from "@ant-design/icons";
import type { Tenant } from "../../types/tenant";
import { formatDate } from "../../utils/dataFormat";

const { Option } = Select;

interface TenantsStepProps {
  tenants: Tenant[];
  selectedTenant: Tenant | null;
  onSelect: (id: number) => void;
  form: FormInstance;
  onNext: () => void;
  onBack: () => void;
  isFirstStep?: boolean;
}

interface InfoFieldProps {
  label: string;
  icon: React.ReactNode;
  value?: string;
  multiline?: boolean;
  active: boolean;
}

const InfoField: React.FC<InfoFieldProps> = ({
  label,
  icon,
  value,
  multiline = false,
  active,
}) => (
  <Form.Item
    label={
      <span
        className={`text-sm font-semibold tracking-widest uppercase flex items-center gap-1.5 transition-colors duration-300 ${
          active ? "text-blue-500" : "text-gray-300"
        }`}
      >
        {icon} {label}
      </span>
    }
    className="mb-5"
  >
    {multiline ? (
      <Input.TextArea
        disabled
        value={value}
        rows={3}
        className={`rounded-xl resize-none transition-all duration-300 ${
          active
            ? "!bg-blue-50 !border-blue-200 !text-[#0f2240]"
            : "!bg-gray-50 !border-gray-100 !text-gray-300"
        }`}
      />
    ) : (
      <Input
        disabled
        value={value}
        className={`rounded-xl transition-all duration-300 ${
          active
            ? "!bg-blue-50 !border-blue-200 !text-[#0f2240]"
            : "!bg-gray-50 !border-gray-100 !text-gray-300"
        }`}
      />
    )}
  </Form.Item>
);

export const TenantStep: React.FC<TenantsStepProps> = ({
  tenants,
  selectedTenant,
  onSelect,
  form,
  onNext,
  onBack,
  isFirstStep = false,
}) => {
  return (
    <div className="flex flex-col gap-7">
      {/* ── Header ── */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
          <UserOutlined className="text-white text-xl" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#0f2240] m-0 leading-tight">
            Chọn Khách Thuê
          </h2>
          <p className="text-sm text-gray-400 m-0 mt-0.5">
            Chọn từ danh sách để tự động điền thông tin
          </p>
        </div>
      </div>

      {/* ── Search box ── */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
        <label className="block text-md font-semibold text-blue-500 uppercase tracking-widest mb-3">
          Tìm kiếm khách thuê
        </label>
        <Select
          className="w-full"
          size="large"
          placeholder={
            <span className="text-gray-300 flex items-center gap-2">
              <SearchOutlined />
              Nhập tên hoặc số điện thoại...
            </span>
          }
          value={selectedTenant?.id ?? undefined}
          onChange={onSelect}
          showSearch
          optionFilterProp="label"
          filterOption={(input, option) =>
            (option?.label as string)
              ?.toLowerCase()
              .includes(input.toLowerCase())
          }
          optionLabelProp="label"
        >
          {tenants.map((c) => (
            <Option
              key={c.id}
              value={c.id}
              label={`${c.fullName} — ${c.phone}`}
            >
              <div className="flex items-center gap-3 py-1">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {c.fullName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-md text-[#0f2240]">
                    {c.fullName}
                  </div>
                  <div className="text-md text-gray-400">{c.phone}</div>
                </div>
              </div>
            </Option>
          ))}
        </Select>
      </div>

      {/* ── Tenant info card ── */}
      <div
        className={`bg-white rounded-2xl overflow-hidden transition-all duration-300 ${
          selectedTenant
            ? "border border-blue-200 shadow-lg shadow-blue-50"
            : "border border-gray-100 shadow-sm"
        }`}
      >
        {/* Card header */}
        <div
          className={`flex items-center gap-3 px-6 py-4 border-b border-gray-100 transition-colors duration-300 ${
            selectedTenant
              ? "bg-gradient-to-r from-blue-50 to-indigo-50"
              : "bg-gray-50"
          }`}
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 transition-all duration-300 ${
              selectedTenant
                ? "bg-gradient-to-br from-blue-500 to-blue-400"
                : "bg-gray-300"
            }`}
          >
            {selectedTenant ? (
              selectedTenant.fullName?.charAt(0).toUpperCase()
            ) : (
              <UserOutlined />
            )}
          </div>
          <div>
            <div
              className={`font-bold text-base transition-colors duration-300 ${
                selectedTenant ? "text-[#0f2240]" : "text-gray-300"
              }`}
            >
              {selectedTenant?.fullName ?? "Chưa chọn khách thuê"}
            </div>
            {selectedTenant && (
              <Tag color="blue" className="mt-1 rounded-full text-md">
                ID: #{selectedTenant.id}
              </Tag>
            )}
          </div>
        </div>

        {/* Card body */}
        <div className="px-6 pt-6 pb-2">
          <Form form={form} layout="vertical">
            <Row gutter={[20, 0]}>
              <Col xs={24} sm={12}>
                <InfoField
                  label="HỌ VÀ TÊN"
                  icon={<UserOutlined />}
                  value={selectedTenant?.fullName}
                  active={!!selectedTenant}
                />
              </Col>
              <Col xs={24} sm={12}>
                <InfoField
                  label="SỐ ĐIỆN THOẠI"
                  icon={<PhoneOutlined />}
                  value={selectedTenant?.phone}
                  active={!!selectedTenant}
                />
              </Col>
              <Col xs={24} sm={12}>
                <InfoField
                  label="CCCD / CMND"
                  icon={<IdcardOutlined />}
                  value={selectedTenant?.idNumber}
                  active={!!selectedTenant}
                />
              </Col>
              <Col xs={24} sm={12}>
                <InfoField
                  label="EMAIL"
                  icon={<MailOutlined />}
                  value={selectedTenant?.email}
                  active={!!selectedTenant}
                />
              </Col>
              <Col xs={24} sm={12}>
                <InfoField
                  label="Ngày sinh"
                  icon={<CalendarOutlined />}
                  value={
                    formatDate(selectedTenant?.dateOfBirth) || "Chưa cập nhật"
                  }
                  active={!!selectedTenant}
                />
              </Col>
              <Col xs={24} sm={12}>
                <InfoField
                  label="Giới tính"
                  icon={<GroupOutlined />}
                  value={selectedTenant?.gender || "Chưa cập nhật"}
                  active={!!selectedTenant}
                />
              </Col>
              <Col span={24}>
                <InfoField
                  label="ĐỊA CHỈ THƯỜNG TRÚ"
                  icon={<EnvironmentOutlined />}
                  value={selectedTenant?.address}
                  multiline
                  active={!!selectedTenant}
                />
              </Col>
            </Row>
          </Form>

          <div className="flex justify-between items-center pt-4 pb-4 border-t border-gray-100 mt-2">
            <Button
              icon={<ArrowLeftOutlined />}
              disabled={isFirstStep}
              onClick={onBack}
              className="rounded-xl px-5"
            >
              Quay lại
            </Button>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              iconPosition="end"
              disabled={!selectedTenant}
              onClick={onNext}
              className="rounded-xl px-6 bg-blue-500 border-blue-500 hover:!bg-blue-600"
            >
              Tiếp theo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
