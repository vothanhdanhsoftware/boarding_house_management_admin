import React from "react";
import { Form, Input, Button, Card, Typography, Space, Divider, message } from "antd";
import { UserOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import loginBg from "../../assets/login-bg.png";

const { Title, Text, Link } = Typography;

const LoginPage: React.FC = () => {
    const navigate = useNavigate();

    const onFinish = (values: any) => {
        console.log("Success:", values);
        message.success("Đăng nhập thành công!");
        navigate("/admin/dashboard");
    };

    return (
        <div style={{
            height: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundImage: `url(${loginBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            position: "relative"
        }}>
            {/* Overlay for glass effect background */}
            <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                backdropFilter: "blur(4px)"
            }} />

            <Card
                className="login-card"
                style={{
                    width: 400,
                    borderRadius: 16,
                    boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
                    backgroundColor: "rgba(255, 255, 255, 0.85)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(255, 255, 255, 0.18)",
                    zIndex: 1
                }}
            >
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div style={{ marginBottom: 16 }}>
                        <img src="/vite.svg" alt="Logo" style={{ width: 64, height: 64 }} />
                    </div>
                    <Title level={2} style={{ marginBottom: 8 }}>Chào mừng trở lại</Title>
                    <Text type="secondary">Cổng quản lý nhà trọ chuyên nghiệp</Text>
                </div>

                <Form
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="email"
                        rules={[{ required: true, message: "Vui lòng nhập Email!" }]}
                    >
                        <Input
                            prefix={<UserOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
                            placeholder="Email / Tên đăng nhập"
                            style={{ borderRadius: 8 }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: "Vui lòng nhập Mật khẩu!" }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
                            placeholder="Mật khẩu"
                            style={{ borderRadius: 8 }}
                        />
                    </Form.Item>

                    <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between" }}>
                        <Form.Item name="remember" valuePropName="checked" noStyle>
                            <Link href="#">Ghi nhớ đăng nhập</Link>
                        </Form.Item>
                        <Link href="#">Quên mật khẩu?</Link>
                    </div>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            style={{
                                height: 45,
                                borderRadius: 8,
                                fontWeight: "bold",
                                backgroundColor: "#1677ff"
                            }}
                        >
                            ĐĂNG NHẬP
                        </Button>
                    </Form.Item>

                    <Divider plain>Hoặc đăng nhập với</Divider>

                    <Space direction="horizontal" style={{ width: "100%", justifyContent: "center" }}>
                        <Button icon={<GoogleOutlined />} shape="circle" size="large" />
                        <Button icon={<FacebookOutlined />} shape="circle" size="large" />
                    </Space>

                    <div style={{ textAlign: "center", marginTop: 24 }}>
                        <Text>Bạn chưa có tài khoản? </Text>
                        <Link href="#">Đăng ký ngay</Link>
                    </div>
                </Form>
            </Card>

            <style>{`
                .login-card .ant-card-body {
                    padding: 40px;
                }
                .login-card:hover {
                    transform: translateY(-5px);
                    transition: all 0.3s ease;
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
