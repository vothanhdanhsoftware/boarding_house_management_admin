import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import {
  Breadcrumb,
  Layout,
  Space,
  Dropdown,
  Avatar,
  theme as antdTheme,
} from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { adminRoutes } from "../../router/index";
import { useMemo } from "react";
import { useAuthStore } from "../../stores/auth.store";
import { authApi } from "../../api/auth.api";
import NotificationPanel from "./NotificationPanel";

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
  const { token } = antdTheme.useToken();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      logout();
      navigate("/login");
    }
  };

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
        onClick: handleLogout,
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
        zIndex: 50,
        position: "sticky",
        top: 0,
      }}
    >
      <Space size="middle">
        {collapsed ? (
          <MenuUnfoldOutlined
            onClick={toggle}
            style={{ fontSize: 20, cursor: "pointer" }}
          />
        ) : (
          <MenuFoldOutlined
            onClick={toggle}
            style={{ fontSize: 20, cursor: "pointer" }}
          />
        )}

        <Breadcrumb style={{ marginLeft: 16 }} className="hidden sm:flex">
          {breadcrumbs.map((item, i) => (
            <Breadcrumb.Item key={i}>{item}</Breadcrumb.Item>
          ))}
        </Breadcrumb>
      </Space>

      <Space size="large">
        <NotificationPanel />

        <Dropdown menu={userMenu} placement="bottomRight">
          <Space style={{ cursor: "pointer", marginLeft: 8 }}>
            <Avatar
              icon={<UserOutlined />}
              style={{ backgroundColor: token.colorPrimary }}
            />
            <span
              className="hidden sm:inline"
              style={{ fontWeight: 500, color: token.colorText }}
            >
              {user?.username || "Admin User"}
            </span>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  );
}
