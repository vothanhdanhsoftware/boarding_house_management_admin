// src/pages/admin/contracts/components/modals/AddCoTenantModal.tsx
import React from "react";
import { Modal, Form, Input, Button, Row, Col, Select, DatePicker } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import dayjs from "dayjs";
import type { CreateCoTenantDto } from "../../../types/contract";

interface AddCoTenantModalProps {
  open: boolean;
  onCancel: () => void;
  contractId: number;
  onSuccess: () => void;
  addCoTenantMutation: UseMutationResult<unknown, Error, CreateCoTenantDto, unknown>;
}

interface AddCoTenantFormValues {
  fullName: string;
  idNumber?: string;
  phone?: string;
  dateOfBirth?: dayjs.Dayjs;
  gender?: string;
  note?: string;
}

const AddCoTenantModal: React.FC<AddCoTenantModalProps> = ({
  open,
  onCancel,
  contractId,
  onSuccess,
  addCoTenantMutation,
}) => {
  const [form] = Form.useForm();

  const handleSubmit = (values: AddCoTenantFormValues) => {
    addCoTenantMutation.mutate({
      contractId,
      fullName: values.fullName,
      idNumber: values.idNumber,
      phone: values.phone,
      dateOfBirth: values.dateOfBirth ? values.dateOfBirth.format("YYYY-MM-DD") : undefined,
      gender: values.gender,
      note: values.note,
    }, {
      onSuccess: () => {
        form.resetFields();
        onSuccess();
      }
    });
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 text-[#0f2240] font-extrabold text-lg">
          <UserAddOutlined className="text-indigo-600" />
          <span>Thêm Thành Viên Ở Ghép</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={620}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="mt-4"
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="fullName"
              label="Họ và tên thành viên"
              rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
            >
              <Input placeholder="Nguyễn Văn A" className="rounded-xl h-11" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="Số điện thoại"
              rules={[
                { required: true, message: "Vui lòng nhập số điện thoại" },
                { pattern: /^[0-9]{10}$/, message: "Số điện thoại không hợp lệ (10 số)" },
              ]}
            >
              <Input placeholder="0987654321" className="rounded-xl h-11" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="idNumber"
              label="Số CCCD / Hộ chiếu"
              rules={[
                { required: true, message: "Vui lòng nhập số CCCD" },
                { pattern: /^[0-9]{12}$/, message: "Số CCCD phải là 12 số" },
              ]}
            >
              <Input placeholder="037123456789" className="rounded-xl h-11" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="dateOfBirth" label="Ngày sinh">
              <DatePicker
                placeholder="Chọn ngày sinh"
                format="DD/MM/YYYY"
                className="w-full rounded-xl h-11"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="gender" label="Giới tính">
              <Select placeholder="Chọn giới tính" className="rounded-xl h-11">
                <Select.Option value="MALE">Nam</Select.Option>
                <Select.Option value="FEMALE">Nữ</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="note" label="Ghi chú thêm">
              <Input
                placeholder="Ví dụ: Bạn cùng lớp, em trai..."
                className="rounded-xl h-11"
              />
            </Form.Item>
          </Col>
        </Row>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
          <Button 
            onClick={onCancel} 
            className="rounded-xl px-5 h-11 font-semibold"
          >
            Hủy bỏ
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={addCoTenantMutation.isPending}
            className="rounded-xl bg-indigo-600 hover:!bg-indigo-700 border-none px-6 h-11 font-bold shadow-md"
          >
            Lưu thành viên
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddCoTenantModal;