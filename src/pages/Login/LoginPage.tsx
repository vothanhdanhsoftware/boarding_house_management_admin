import React, { useState } from "react";
import { Form, Input, Button, Typography, message, ConfigProvider } from "antd";
import {
  UserOutlined,
  LockOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { authApi } from "../../api/auth.api";
import { useAuthStore } from "../../stores/auth.store";

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [form] = Form.useForm<{
    email: string;
    password: string;
  }>();

  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { email, password } = await form.validateFields();
      const response = await authApi.login({ email, password });
      console.log(response);

      // Lưu vào store
      setAuth(response.user, response.access_token, response.permissions);

      message.success("Đăng nhập thành công");
      navigate("/admin/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      message.error(error.response?.data?.message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#6366f1",
          borderRadius: 12,
        },
      }}
    >
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-sans">
        {/* Background Image with Overlay */}
        <div
          className="absolute inset-0 z-0 scale-105 animate-pulse-slow"
          style={{
            backgroundImage: "url('/assets/images/login_bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "brightness(0.6)",
          }}
        />

        {/* Animated Orbs for Depth */}
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-600/30 rounded-full blur-[120px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-purple-600/30 rounded-full blur-[120px] animate-blob animation-delay-2000" />

        <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col md:flex-row items-center gap-12">
          {/* Welcome Text Section */}
          <div className="flex-1 text-white space-y-6 hidden md:block">
            <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium mb-4">
              Welcome to Management Portal
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              Quản lý <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Nhà trọ <br />A RIỀNG
              </span>
            </h1>
            <p className="text-lg text-white/70 max-w-md">
              Hệ thống quản lý chuyên nghiệp cho phòng trọ, căn hộ dịch vụ và
              chung cư mini.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full border-2 border-indigo-900 bg-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-900 overflow-hidden"
                  >
                    <img
                      src={`https://i.pravatar.cc/100?img=${i + 10}`}
                      alt="user"
                    />
                  </div>
                ))}
              </div>
              <span className="text-sm text-white/60">
                Join 500+ managers nationwide
              </span>
            </div>
          </div>

          {/* Login Card */}
          <div className="w-full max-w-[440px]">
            <div className="bg-white/90 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] shadow-2xl border border-white/20">
              <div className="mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg mb-6 transform -rotate-3">
                  <LockOutlined className="text-2xl text-white" />
                </div>
                <Title
                  level={2}
                  style={{ margin: 0, fontWeight: 800, letterSpacing: -0.5 }}
                >
                  Đăng nhập
                </Title>
                <Text className="text-gray-500 mt-2 block">
                  Vui lòng nhập tài khoản để tiếp tục
                </Text>
              </div>

              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                requiredMark={false}
                size="large"
                className="space-y-4"
              >
                <Form.Item
                  name="email"
                  label={
                    <span className="text-gray-600 font-medium">Email</span>
                  }
                  rules={[
                    {
                      required: true,
                      type: "email",
                      message: "Vui lòng nhập email hợp lệ",
                    },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder="name@example.com"
                    className="h-12 border-gray-200 hover:border-indigo-400 focus:border-indigo-500 rounded-xl"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={
                    <div className="flex justify-between w-full">
                      <span className="text-gray-600 font-medium">
                        Mật khẩu
                      </span>
                    </div>
                  }
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu" },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="••••••••"
                    className="h-12 border-gray-200 hover:border-indigo-400 focus:border-indigo-500 rounded-xl"
                  />
                </Form.Item>

                <div className="h-4" />

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    className="h-12 bg-indigo-600 hover:bg-indigo-700 border-none rounded-xl text-base font-bold flex items-center justify-center gap-2 group shadow-indigo-200 shadow-lg"
                  >
                    <span>Truy cập hệ thống</span>
                    <ArrowRightOutlined className="group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1.05); }
          50% { transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 20s ease-in-out infinite;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default LoginPage;
