import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SearchOutlined,
    BellOutlined,
    TranslationOutlined,
    MoonOutlined,
    SunOutlined,
    UserOutlined,
    LogoutOutlined,
    SettingOutlined
} from "@ant-design/icons";
import { Breadcrumb, Layout, Input, Badge, Button, Space, Dropdown, Avatar, theme as antdTheme } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { adminRoutes } from "../../routes/adminRoutes";
import { useAppConfig } from "../../provider/AppConfigProvider";

const { Header } = Layout;

export default function Navbar({
    collapsed,
    toggle,
}: {
    collapsed: boolean;
    toggle: () => void;
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const { themeMode, toggleTheme, language, setLanguage } = useAppConfig();
    const { token } = antdTheme.useToken();

    const findRoute = adminRoutes.find((r) =>
        location.pathname.startsWith(r.path)
    );

    const langMenu = {
        items: [
            { key: "vi", label: "Tiếng Việt", onClick: () => setLanguage("vi") },
            { key: "en", label: "English", onClick: () => setLanguage("en") },
        ],
    };

    const userMenu = {
        items: [
            { key: "profile", label: "Thông tin cá nhân", icon: <UserOutlined /> },
            { key: "settings", label: "Cài đặt", icon: <SettingOutlined /> },
            { type: "divider" as const },
            {
                key: "logout",
                label: "Đăng xuất",
                icon: <LogoutOutlined />,
                danger: true,
                onClick: () => navigate("/login")
            },
        ],
    };

    return (
        <Header style={{
            background: token.colorBgContainer,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 4px rgba(0,21,41,.08)",
            zIndex: 1,
            position: 'sticky',
            top: 0
        }}>
            <Space size="middle">
                {collapsed ? (
                    <MenuUnfoldOutlined onClick={toggle} style={{ fontSize: 18, cursor: 'pointer' }} />
                ) : (
                    <MenuFoldOutlined onClick={toggle} style={{ fontSize: 18, cursor: 'pointer' }} />
                )}

                <Breadcrumb style={{ marginLeft: 16 }}>
                    <Breadcrumb.Item>Admin</Breadcrumb.Item>
                    {findRoute && <Breadcrumb.Item>{findRoute.title}</Breadcrumb.Item>}
                </Breadcrumb>
            </Space>

            <Space size="large">
                <Input
                    prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
                    placeholder="Tìm kiếm..."
                    variant="filled"
                    style={{ width: 200, borderRadius: 20 }}
                />

                <Badge count={5} size="small">
                    <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
                </Badge>

                <Button
                    type="text"
                    icon={themeMode === "dark" ? <SunOutlined /> : <MoonOutlined />}
                    onClick={toggleTheme}
                    style={{ fontSize: 18 }}
                />

                <Dropdown menu={langMenu} placement="bottomRight">
                    <Button type="text" icon={<TranslationOutlined style={{ fontSize: 18 }} />}>
                        {language === "vi" ? "VN" : "EN"}
                    </Button>
                </Dropdown>

                <Dropdown menu={userMenu} placement="bottomRight">
                    <Space style={{ cursor: 'pointer', marginLeft: 8 }}>
                        <Avatar icon={<UserOutlined />} style={{ backgroundColor: token.colorPrimary }} />
                        <span style={{ fontWeight: 500, color: token.colorText }}>Admin User</span>
                    </Space>
                </Dropdown>
            </Space>
        </Header>
    );
}
