import React from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Upload,
  Typography,
  Tabs,
  Badge,
  Divider,
  Tag,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  CameraOutlined,
  SaveOutlined,
  SafetyCertificateOutlined,
  BellOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
  // const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [pwdForm] = Form.useForm();

  // const handleUpdateProfile = (values: any) => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     console.log("Update profile:", values);
  //     message.success("Cập nhật thông tin thành công!");
  //     setLoading(false);
  //   }, 1000);
  // };

  // const handleChangePassword = (values: any) => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     console.log("Change password:", values);
  //     message.success("Đổi mật khẩu thành công!");
  //     pwdForm.resetFields();
  //     setLoading(false);
  //   }, 1000);
  // };

  return (
    <div className="p-6 max-w-[1200px] mx-auto space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Title level={2} className="!mb-1 font-extrabold tracking-tight">
            Cài đặt tài khoản
          </Title>
          <Text className="text-gray-500 text-base">
            Quản lý thông tin cá nhân và bảo mật của bạn
          </Text>
        </div>
        <div className="flex gap-3">
          <Badge count={3} offset={[-2, 2]}>
            <Button
              icon={<BellOutlined />}
              className="rounded-xl h-10 w-10 flex items-center justify-center"
            />
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Avatar & Basic Stats */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-xl shadow-indigo-50 overflow-hidden group sticky top-24">
            <div className="relative h-24 bg-gradient-to-r from-indigo-500 to-purple-600" />
            <div className="px-6 pb-8 text-center -mt-12 relative z-10">
              <div className="inline-block relative">
                <div className="w-24 h-24 rounded-[2rem] bg-white p-1 shadow-2xl">
                  <div className="w-full h-full rounded-[1.8rem] bg-indigo-100 flex items-center justify-center overflow-hidden border-4 border-white">
                    <img
                      src="https://i.pravatar.cc/300?u=admin"
                      alt="avatar"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <Upload showUploadList={false}>
                  <Button
                    icon={<CameraOutlined className="text-xs" />}
                    className="absolute bottom-0 right-0 h-8 w-8 !rounded-xl border-none bg-white shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all text-indigo-600"
                  />
                </Upload>
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  Admin Quản lý
                </h3>
                <Tag
                  color="blue"
                  className="rounded-full border-none px-3 py-0 flex items-center justify-center w-fit mx-auto font-bold uppercase tracking-wider text-[9px] bg-indigo-50 text-indigo-600 h-5"
                >
                  Administrator
                </Tag>
              </div>

              <Divider className="my-6 border-gray-100" />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400">Trạng thái</span>
                  <span className="font-bold text-green-600 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Online
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400">Tham gia</span>
                  <span className="font-bold text-gray-700">01/2024</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Tabs for Settings */}
        <div className="lg:col-span-3">
          <Card className="rounded-[2.5rem] border-none shadow-xl shadow-indigo-50 p-2 lg:p-6 min-h-[600px]">
            <Tabs
              defaultActiveKey="1"
              className="custom-tabs"
              items={[
                {
                  key: "1",
                  label: (
                    <span className="flex items-center gap-2 px-4">
                      <UserOutlined /> Hồ sơ cá nhân
                    </span>
                  ),
                  children: (
                    <div className="py-6 space-y-8 animate-slide-up">
                      <Form
                        form={form}
                        layout="vertical"
                        requiredMark={false}
                        initialValues={{
                          name: "Admin Quản lý",
                          email: "admin@arieng.com",
                          phone: "0987654321",
                        }}
                        onFinish={() => {}}
                        className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
                      >
                        <Form.Item
                          name="name"
                          label={
                            <span className="font-bold text-gray-600">
                              Họ và tên
                            </span>
                          }
                          rules={[
                            { required: true, message: "Nhập họ và tên" },
                          ]}
                        >
                          <Input
                            prefix={<UserOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item
                          name="email"
                          label={
                            <span className="font-bold text-gray-600">
                              Email công việc
                            </span>
                          }
                          rules={[{ required: true, type: "email" }]}
                        >
                          <Input
                            prefix={<MailOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item
                          name="phone"
                          label={
                            <span className="font-bold text-gray-600">
                              Số điện thoại
                            </span>
                          }
                        >
                          <Input
                            prefix={<PhoneOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item
                          name="address"
                          label={
                            <span className="font-bold text-gray-600">
                              Địa chỉ liên hệ
                            </span>
                          }
                        >
                          <Input
                            className="h-12 rounded-xl"
                            placeholder="Thành phố, Quận..."
                          />
                        </Form.Item>

                        <div className="md:col-span-2 pt-6">
                          <Button
                            type="primary"
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            className="h-12 px-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100"
                          >
                            Lưu thay đổi
                          </Button>
                        </div>
                      </Form>
                    </div>
                  ),
                },
                {
                  key: "2",
                  label: (
                    <span className="flex items-center gap-2 px-4">
                      <LockOutlined /> Bảo mật
                    </span>
                  ),
                  children: (
                    <div className="py-6 space-y-8 animate-slide-up">
                      <div className="bg-amber-50 p-6 rounded-3xl flex items-start gap-4">
                        <div className="p-3 bg-white rounded-2xl shadow-sm">
                          <SafetyCertificateOutlined className="text-2xl text-amber-500" />
                        </div>
                        <div>
                          <p className="font-bold text-amber-900 mb-1">
                            Mật khẩu mạnh bảo vệ bạn tốt hơn
                          </p>
                          <p className="text-amber-700 text-sm">
                            Nên sử dụng ít nhất 8 ký tự bao gồm chữ cái, số và
                            ký tự đặc biệt.
                          </p>
                        </div>
                      </div>

                      <Form
                        form={pwdForm}
                        layout="vertical"
                        requiredMark={false}
                        onFinish={() => {}}
                        className="max-w-md space-y-4"
                      >
                        <Form.Item
                          name="oldPassword"
                          label={
                            <span className="font-bold text-gray-600">
                              Mật khẩu hiện tại
                            </span>
                          }
                          rules={[{ required: true }]}
                        >
                          <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item
                          name="newPassword"
                          label={
                            <span className="font-bold text-gray-600">
                              Mật khẩu mới
                            </span>
                          }
                          rules={[{ required: true }]}
                        >
                          <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item
                          name="confirmPassword"
                          label={
                            <span className="font-bold text-gray-600">
                              Xác nhận mật khẩu mới
                            </span>
                          }
                          dependencies={["newPassword"]}
                          rules={[
                            { required: true },
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (
                                  !value ||
                                  getFieldValue("newPassword") === value
                                ) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(
                                  new Error("Mật khẩu xác nhận chưa khớp!"),
                                );
                              },
                            }),
                          ]}
                        >
                          <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl"
                          />
                        </Form.Item>

                        <div className="pt-4">
                          <Button
                            type="primary"
                            htmlType="submit"
                            className="h-12 px-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100"
                          >
                            Cập nhật mật khẩu
                          </Button>
                        </div>
                      </Form>
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.5s ease-out forwards; }
        
        .custom-tabs .ant-tabs-nav::before { border: none !important; }
        .custom-tabs .ant-tabs-tab { border-radius: 12px !important; margin: 0 4px !important; transition: all 0.3s !important; }
        .custom-tabs .ant-tabs-tab-active { background: #f5f3ff !important; }
        .custom-tabs .ant-tabs-ink-bar { height: 4px !important; border-radius: 2px !important; background: #6366f1 !important; }
        
        .ant-form-item-label label { font-size: 13px !important; }
        .ant-input-affix-wrapper { border-color: #f3f4f6 !important; }
        .ant-input-affix-wrapper:hover { border-color: #6366f1 !important; }
      `}</style>
    </div>
  );
};

export default ProfilePage;
