import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import "./LoginPage.scss";
import { authApi } from "../../api/auth.api";
import { setToken } from "../../utils/auth";

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [form] = Form.useForm<{
    email: string;
    password: string;
  }>();

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async () => {
    setLoading(true);
    const { email, password } = await form.validateFields();
    try {
      const response = await authApi.login({ email, password });
      console.log("response", response);
      setToken(response.access_token);
      message.success("Đăng nhập thành công");
      navigate("/admin");
    } catch (error) {
      console.log("error", error);
      message.error(error.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__overlay" />

      <Card
        className="login-page__card"
        style={{
          width: 400,
          borderRadius: 16,
          boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
          zIndex: 1,
        }}
      >
        <div className="login-page__header">
          <Title
            level={2}
            style={{ marginBottom: 8, fontWeight: "bold", fontFamily: "Arial" }}
          >
            ĐĂNG NHẬP
          </Title>
          <Text type="secondary">Cổng quản lý nhà trọ A RIỀNG</Text>
        </div>

        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={handleSubmit}
          form={form}
          layout={"vertical"}
          size="large"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Vui lòng nhập Email" }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
              placeholder="Email"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: "Vui lòng nhập Mật khẩu" }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
              placeholder="Mật khẩu"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              style={{ width: "100%" }}
            >
              Login
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
