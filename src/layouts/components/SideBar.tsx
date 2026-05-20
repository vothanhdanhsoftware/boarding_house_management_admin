import { Menu, Layout, ConfigProvider } from "antd";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import type { Route } from "../../router";
import { useState } from "react";

const { Sider } = Layout;
const { SubMenu } = Menu;

export default function Sidebar({
  routes,
  collapsed,
  isDrawer = false,
  onClose,
}: {
  routes: Route[];
  collapsed: boolean;
  isDrawer?: boolean;
  onClose?: () => void;
}) {
  const location = useLocation();

  const pathParts = location.pathname.split("/").filter(Boolean);
  const openKey = pathParts.length >= 2 ? `/admin/${pathParts[1]}` : "";
  const [isHoverClose, setIsHoverClose] = useState(false);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#4f7cff",
        },
        components: {
          Menu: {
            itemSelectedColor: "#4f7cff",
            itemSelectedBg: "rgba(79, 124, 255, 0.1)",
            itemHoverColor: "#4f7cff",
            itemHoverBg: "rgba(79, 124, 255, 0.05)",
          },
        },
      }}
    >
      {isDrawer ? (
        <div
          style={{
            width: 240,
            height: "100%",
            minHeight: 0,
            background: "#ffffff",
            borderRight: "1px solid #f0f0f0",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              flex: "0 0 64px",
              height: "64px",
              color: "#1f2937",
              padding: "20px 24px",
              textAlign: "center",
              fontWeight: "800",
              fontSize: "20px",
              letterSpacing: "0.5px",
              cursor: "pointer",
              borderBottom: "1px solid #f0f0f0",
              whiteSpace: "nowrap",
              overflow: "hidden",
              transition: "all 0.3s ease",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Link
              to="/admin/dashboard"
              style={{
                color: "inherit",
                textDecoration: "none",
                display: "block",
              }}
            >
              <span>
                <span style={{ color: "#4f7cff", fontWeight: 900 }}>A</span>{" "}
                RIỀNG
              </span>
            </Link>
            {/* Nút X đóng Drawer: hiện ở mobile/tablet */}
            <button
              onClick={onClose}
              onMouseEnter={() => setIsHoverClose(true)}
              onMouseLeave={() => setIsHoverClose(false)}
              style={{
                border: "none",
                background: isHoverClose ? "rgba(79, 124, 255, 0.08)" : "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 4,
                borderRadius: 8,
                color: isHoverClose ? "#4f7cff" : "#6b7280",
                transition: "all 0.2s ease",
                gap: 4,
              }}
            >
              <X size={24} />
              {/* Chữ "Đóng" chỉ hiện khi hover, trên desktop */}
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  maxWidth: isHoverClose ? 40 : 0,
                  opacity: isHoverClose ? 1 : 0,
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease",
                }}
              >
                Đóng
              </span>
            </button>
          </div>


          <div
            className="custom-sidebar-scrollbar"
            style={{
              height: "calc(100% - 64px)",
              overflow: "auto",
            }}
          >
            <Menu
              theme="light"
              mode="inline"
              selectedKeys={[location.pathname]}
              defaultOpenKeys={openKey ? [openKey] : []}
              style={{ borderRight: "none", paddingBottom: 32 }}
            >
              {routes
                .filter((route) => route.path && route.meta && !route.hidden)
                .map((route) => {
                  const fullRoutePath = `/admin/${route.path}`;

                  if (route.children && route.children.length > 0) {
                    return (
                      <SubMenu
                        key={fullRoutePath}
                        icon={route.meta?.icon}
                        title={route.meta?.title}
                      >
                        {route.children.map((child) => {
                          if (!child.path || !child.meta || child.hidden)
                            return null;
                          const fullChildPath = `${fullRoutePath}/${child.path}`;
                          return (
                            <Menu.Item key={fullChildPath}>
                              <Link to={fullChildPath}>
                                {child.meta?.title}
                              </Link>
                            </Menu.Item>
                          );
                        })}
                      </SubMenu>
                    );
                  }

                  return (
                    <Menu.Item key={fullRoutePath} icon={route.meta?.icon}>
                      <Link to={fullRoutePath}>{route.meta?.title}</Link>
                    </Menu.Item>
                  );
                })}
            </Menu>
          </div>
        </div>
      ) : (
        <Sider
          theme="light"
          collapsible={false}
          collapsed={collapsed}
          width={250}
          style={{
            height: "100vh",
            minHeight: 0,
            position: "sticky",
            top: 0,
            zIndex: 2000,
            background: "#ffffff",
            borderRight: "1px solid #f0f0f0",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              flex: "0 0 64px",
              height: "64px",
              color: "#1f2937",
              padding: collapsed ? "20px 8px" : "20px 24px",
              textAlign: "center",
              fontWeight: "800",
              fontSize: collapsed ? "16px" : "20px",
              letterSpacing: "0.5px",
              cursor: "pointer",
              borderBottom: "1px solid #f0f0f0",
              whiteSpace: "nowrap",
              overflow: "hidden",
              transition: "all 0.3s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Link
              to="/admin/dashboard"
              style={{
                color: "inherit",
                textDecoration: "none",
                display: "block",
              }}
            >
              {collapsed ? (
                <span style={{ color: "#4f7cff", fontWeight: 900 }}>AR</span>
              ) : (
                <span>
                  <span style={{ color: "#4f7cff", fontWeight: 900 }}>A</span>{" "}
                  RIỀNG
                </span>
              )}
            </Link>
          </div>

          <div
            className="custom-sidebar-scrollbar"
            style={{
              height: "calc(100vh - 64px)",
              overflow: "auto",
            }}
          >
            <Menu
              theme="light"
              mode="inline"
              selectedKeys={[location.pathname]}
              defaultOpenKeys={openKey ? [openKey] : []}
              style={{ borderRight: "none", paddingBottom: 32 }}
            >
              {routes
                .filter((route) => route.path && route.meta && !route.hidden)
                .map((route) => {
                  const fullRoutePath = `/admin/${route.path}`;

                  if (route.children && route.children.length > 0) {
                    return (
                      <SubMenu
                        key={fullRoutePath}
                        icon={route.meta?.icon}
                        title={route.meta?.title}
                      >
                        {route.children.map((child) => {
                          if (!child.path || !child.meta || child.hidden)
                            return null;
                          const fullChildPath = `${fullRoutePath}/${child.path}`;
                          return (
                            <Menu.Item key={fullChildPath}>
                              <Link to={fullChildPath}>
                                {child.meta?.title}
                              </Link>
                            </Menu.Item>
                          );
                        })}
                      </SubMenu>
                    );
                  }

                  return (
                    <Menu.Item key={fullRoutePath} icon={route.meta?.icon}>
                      <Link to={fullRoutePath}>{route.meta?.title}</Link>
                    </Menu.Item>
                  );
                })}
            </Menu>
          </div>
        </Sider>
      )}
    </ConfigProvider>
  );
}
