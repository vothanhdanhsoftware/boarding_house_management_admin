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
} from "@ant-design/icons";
import {
  Breadcrumb,
  Layout,
  Input,
  Badge,
  Button,
  Space,
  Dropdown,
  Avatar,
  theme as antdTheme,
} from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppConfig } from "../../provider/AppConfigProvider";
import { adminRoutes } from "../../router/index";
import { useMemo } from "react";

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

  const breadcrumbs = useMemo(() => {
    const paths = location.pathname.split("/").filter(Boolean);
    // Remove 'admin' from paths for easier matching
    const relativePaths = paths.filter((p) => p !== "admin");

    const labels: string[] = [];
    let currentRoutes = adminRoutes;

    relativePaths.forEach((p) => {
      const match = currentRoutes.find((r) => r.path === p);
      if (match) {
        if (match.meta?.title) labels.push(match.meta.title);
        if (match.children) currentRoutes = match.children;
      }
    });

    return labels.length > 0 ? labels : ["Dashboard"];
  }, [location.pathname]);

  const langMenu = {
    items: [
      { key: "vi", label: "Tiếng Việt", onClick: () => setLanguage("vi") },
      { key: "en", label: "English", onClick: () => setLanguage("en") },
    ],
  };

  const userMenu = {
    items: [
      {
        key: "profile",
        label: "Thông tin cá nhân",
        icon: <UserOutlined />,
        onClick: () => navigate("/admin/profile"),
      },
      {
        key: "logout",
        label: "Đăng xuất",
        icon: <LogoutOutlined />,
        danger: true,
        onClick: () => navigate("/login"),
      },
    ],
  };

  return (
    <Header
      style={{
        background: token.colorBgContainer,
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 1px 4px rgba(0,21,41,.08)",
        zIndex: 1,
        position: "sticky",
        top: 0,
      }}
    >
      <Space size="middle">
        {collapsed ? (
          <MenuUnfoldOutlined
            onClick={toggle}
            style={{ fontSize: 18, cursor: "pointer" }}
          />
        ) : (
          <MenuFoldOutlined
            onClick={toggle}
            style={{ fontSize: 18, cursor: "pointer" }}
          />
        )}

        <Breadcrumb
          style={{ marginLeft: 16 }}
          className={!collapsed ? "mobile-breadcrumb-none" : ""}
        >
          {breadcrumbs.map((item, i) => (
            <Breadcrumb.Item key={i}>{item}</Breadcrumb.Item>
          ))}
        </Breadcrumb>
      </Space>

      <Space size="large">
        <Input
          prefix={
            <SearchOutlined style={{ color: token.colorTextPlaceholder }} />
          }
          placeholder="Tìm kiếm..."
          variant="filled"
          style={{ width: 200, borderRadius: 20 }}
        />

        <Badge count={5} size="small">
          <Button
            type="text"
            icon={<BellOutlined style={{ fontSize: 18 }} />}
          />
        </Badge>

        <Button
          type="text"
          icon={themeMode === "dark" ? <SunOutlined /> : <MoonOutlined />}
          onClick={toggleTheme}
          style={{ fontSize: 18 }}
        />

        <Dropdown menu={langMenu} placement="bottomRight">
          <Button
            type="text"
            icon={<TranslationOutlined style={{ fontSize: 18 }} />}
          >
            {language === "vi" ? "VN" : "EN"}
          </Button>
        </Dropdown>

        <Dropdown menu={userMenu} placement="bottomRight">
          <Space style={{ cursor: "pointer", marginLeft: 8 }}>
            <Avatar
              icon={<UserOutlined />}
              style={{ backgroundColor: token.colorPrimary }}
            />
            <span style={{ fontWeight: 500, color: token.colorText }}>
              Admin User
            </span>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  );
}
