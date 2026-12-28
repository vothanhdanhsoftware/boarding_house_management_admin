import React from "react";
import { Col, DatePicker, Form, Input, Modal, Row, Select } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import dayjs from "dayjs";
import type { CreateCoTenantDto } from "../../../../types/contract";

interface AddCoTenantModalProps {
  open: boolean;
  onCancel: () => void;
  contractId: number;
  onSuccess: () => void;
  addCoTenantMutation: UseMutationResult<
    unknown,
    Error,
    CreateCoTenantDto,
    unknown
  >;
}

interface AddCoTenantFormValues {
  fullName: string;
  idNumber?: string;
  phone?: string;
  dateOfBirth?: dayjs.Dayjs;
  gender?: string;
  note?: string;
}

export const AddCoTenantModal: React.FC<AddCoTenantModalProps> = ({
  open,
  onCancel,
  contractId,
  onSuccess,
  addCoTenantMutation,
}) => {
  const [form] = Form.useForm<AddCoTenantFormValues>();

  const handleSubmit = (values: AddCoTenantFormValues) => {
    addCoTenantMutation.mutate(
      {
        contractId,
        fullName: values.fullName,
        idNumber: values.idNumber,
        phone: values.phone,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : undefined,
        gender: values.gender,
        note: values.note,
      },
      {
        onSuccess: () => {
          form.resetFields();
          onSuccess();
        },
      },
    );
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 font-semibold">
          <UserAddOutlined className="text-blue-600" />
          <span>Thêm thành viên ở ghép</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText="Lưu thành viên"
      cancelText="Hủy"
      confirmLoading={addCoTenantMutation.isPending}
      width={620}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="pt-3"
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="fullName"
              label="Họ và tên thành viên"
              rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
            >
              <Input placeholder="Nguyễn Văn A" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="Số điện thoại"
              rules={[
                { required: true, message: "Vui lòng nhập số điện thoại" },
                {
                  pattern: /^[0-9]{10}$/,
                  message: "Số điện thoại không hợp lệ (10 số)",
                },
              ]}
            >
              <Input placeholder="0987654321" />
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
              <Input placeholder="037123456789" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="dateOfBirth" label="Ngày sinh">
              <DatePicker
                placeholder="Chọn ngày sinh"
                format="DD/MM/YYYY"
                className="w-full"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="gender" label="Giới tính">
              <Select
                placeholder="Chọn giới tính"
                options={[
                  { value: "MALE", label: "Nam" },
                  { value: "FEMALE", label: "Nữ" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="note" label="Ghi chú thêm">
              <Input placeholder="Ví dụ: Bạn cùng lớp, em trai..." />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};
