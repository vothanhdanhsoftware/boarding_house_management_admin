import React, { useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Upload,
  Typography,
  Tabs,
  Divider,
  Tag,
  message,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  CameraOutlined,
  SaveOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../../api/user.api";
import { formatDate } from "../../utils/dataFormat";
import type {
  UpdatePasswordCommand,
  UpdateUserProfileCommand,
} from "../../types/user";

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const [pwdForm] = Form.useForm();

  const { data: user, isLoading: isFetchingUser } = useQuery({
    queryKey: ["profile"],
    queryFn: userApi.getProfile,
  });

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        phone: user.phone,
      });
    }
  }, [user, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (values: UpdateUserProfileCommand) => {
      if (!user?.id) throw new Error("User not found");
      return userApi.updateUserProfile(user.id, values);
    },
    onSuccess: () => {
      message.success("Cập nhật thông tin thành công!");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error) => {
      console.error("Error updating profile:", error);
      message.error("Cập nhật thông tin thất bại!");
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (values: UpdatePasswordCommand) => {
      if (!user?.id) throw new Error("User not found");
      return userApi.changePassword(user.id, values.newPassword);
    },
    onSuccess: () => {
      message.success("Đổi mật khẩu thành công!");
      pwdForm.resetFields();
    },
    onError: (error) => {
      console.error("Error changing password:", error);
      message.error("Đổi mật khẩu thất bại!");
    },
  });

  const handleUpdateProfile = (values: UpdateUserProfileCommand) => {
    updateProfileMutation.mutate(values);
  };

  const handleChangePassword = (values: UpdatePasswordCommand) => {
    changePasswordMutation.mutate(values);
  };

  const loading =
    isFetchingUser ||
    updateProfileMutation.isPending ||
    changePasswordMutation.isPending;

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
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt="avatar"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <UserOutlined className="text-4xl text-indigo-600" />
                    )}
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
                  {user?.username || "Administrator"}
                </h3>
                <Tag
                  color="blue"
                  className="rounded-full border-none px-3 py-0 flex items-center justify-center w-fit mx-auto font-bold uppercase tracking-wider text-[9px] bg-indigo-50 text-indigo-600 h-5"
                >
                  {user?.roles?.[0] || "Admin"}
                </Tag>
              </div>

              <Divider className="my-6 border-gray-100" />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400">Trạng thái</span>
                  <Tag
                    color={user?.isActive ? "green" : "red"}
                    className="rounded-full border-none px-3 py-0 flex items-center justify-center w-fit mx-auto font-bold uppercase tracking-wider text-[9px] bg-indigo-50 text-indigo-600 h-5"
                  >
                    {user?.isActive ? "Hoạt động" : "Không hoạt động"}
                  </Tag>
                </div>
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400">Tham gia</span>
                  <span className="font-bold text-gray-700">
                    {user?.createdAt ? formatDate(user.createdAt) : ""}
                  </span>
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
                        onFinish={handleUpdateProfile}
                        className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
                      >
                        <Form.Item
                          name="username"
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
                              Email
                            </span>
                          }
                          rules={[{ required: true, type: "email" }]}
                        >
                          <Input
                            prefix={<MailOutlined className="text-gray-400" />}
                            className="h-12 rounded-xl bg-gray-50"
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

                        <div className="md:col-span-2 pt-6">
                          <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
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
                        onFinish={handleChangePassword}
                        className="max-w-md space-y-4"
                      >
                        <Form.Item
                          name="oldPassword"
                          label={
                            <span className="font-bold text-gray-600">
                              Mật khẩu hiện tại
                            </span>
                          }
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập mật khẩu hiện tại",
                            },
                          ]}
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
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập mật khẩu mới",
                            },
                          ]}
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
                            {
                              required: true,
                              message: "Vui lòng xác nhận mật khẩu mới",
                            },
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
                            loading={loading}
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
