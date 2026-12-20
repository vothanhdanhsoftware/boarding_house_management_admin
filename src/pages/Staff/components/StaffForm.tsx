import { Col, DatePicker, Form, Input, Row, Select, type FormInstance } from "antd";
import {
  HomeOutlined, IdcardOutlined, MailOutlined, PhoneOutlined, SolutionOutlined, UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { StaffPositionLabel, type Staff } from "../../../types/staff";

interface StaffFormProps {
  form: FormInstance;
  staff?: Staff;
  classNames: {
    formItem: string;
    input: string;
    select: string;
    datePicker?: string;
    infoAlert?: string;
  };
}

export function StaffForm({ form, staff, classNames }: StaffFormProps) {
  const creating = !staff;
  const initialValues = staff && {
    ...staff,
    username: staff.user?.username,
    email: staff.user?.email,
    dateOfBirth: staff.dateOfBirth ? dayjs(staff.dateOfBirth) : null,
    startDate: staff.startDate ? dayjs(staff.startDate) : null,
    endDate: staff.endDate ? dayjs(staff.endDate) : null,
  };

  return (
    <Form layout="vertical" form={form} initialValues={initialValues}>
      {creating && (
        <div className={classNames.infoAlert}>
          <div className="flex rounded-full bg-white p-1">
            <UserOutlined className="text-sm text-amber-500" />
          </div>
          <span>
            Tài khoản nhân viên sẽ dùng để đăng nhập vào hệ thống quản lý.
          </span>
        </div>
      )}

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="fullName"
            label="Họ và tên"
            className={classNames.formItem}
            rules={creating ? [{ required: true, message: "Vui lòng nhập họ và tên" }] : undefined}
          >
            <Input
              prefix={<UserOutlined className="text-neutral-400" />}
              placeholder="Nguyễn Văn A"
              className={classNames.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            className={classNames.formItem}
            rules={creating ? [
              { required: true, message: "Vui lòng nhập tên đăng nhập" },
            ] : undefined}
          >
            <Input
              prefix={<SolutionOutlined className="text-neutral-400" />}
              placeholder="nguyenvana"
              className={classNames.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="email"
            label="Địa chỉ Email"
            className={classNames.formItem}
            rules={creating ? [
              { required: true, message: "Vui lòng nhập địa chỉ email" },
              {
                pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message:
                  "Email không được chứa dấu hoặc ký tự đặc biệt không hợp lệ",
              },
            ] : undefined}
          >
            <Input
              prefix={<MailOutlined className="text-neutral-400" />}
              placeholder="example@mail.com"
              className={classNames.input}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            className={classNames.formItem}
            rules={creating ? [
              { required: true, message: "Vui lòng nhập số điện thoại" },
              {
                pattern: /^(0[3|5|7|8|9])+([0-9]{8})$/,
                message: "Số điện thoại không đúng định dạng",
              },
            ] : undefined}
          >
            <Input
              prefix={<PhoneOutlined className="text-neutral-400" />}
              placeholder="0xxx xxx xxx"
              className={classNames.input}
              maxLength={creating ? 10 : undefined}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="position"
            label="Chức vụ"
            className={classNames.formItem}
            rules={creating ? [{ required: true, message: "Vui lòng chọn chức vụ" }] : undefined}
          >
            <Select
              placeholder="Chọn chức vụ"
              className={classNames.select}
              options={Object.entries(StaffPositionLabel).map(
                ([value, label]) => ({
                  value,
                  label,
                }),
              )}
            />
          </Form.Item>
        </Col>
        {!creating && (
          <>
            <Col span={12}>
              <Form.Item
                name="idNumber"
                label="Số CCCD/CMND"
                className={classNames.formItem}
              >
                <Input
                  prefix={<IdcardOutlined className="text-neutral-400" />}
                  className={classNames.input}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="gender"
                label="Giới tính"
                className={classNames.formItem}
              >
                <Select
                  placeholder="Chọn giới tính"
                  className={classNames.select}
                  options={[
                    { value: "Nam", label: "Nam" },
                    { value: "Nữ", label: "Nữ" },
                    { value: "Khác", label: "Khác" },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="dateOfBirth"
                label="Ngày sinh"
                className={classNames.formItem}
              >
                <DatePicker
                  className={classNames.datePicker}
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="startDate"
                label="Ngày bắt đầu làm"
                className={classNames.formItem}
              >
                <DatePicker className={classNames.datePicker} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endDate"
                label="Ngày kết thúc"
                className={classNames.formItem}
              >
                <DatePicker className={classNames.datePicker} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="address"
                label="Địa chỉ thường trú"
                className={classNames.formItem}
              >
                <Input
                  prefix={<HomeOutlined className="text-neutral-400" />}
                  className={classNames.input}
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="note" label="Ghi chú" className={classNames.formItem}>
                <Input.TextArea
                  rows={2}
                  className={`!h-auto ${classNames.input}`}
                />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </Form>
  );
}
