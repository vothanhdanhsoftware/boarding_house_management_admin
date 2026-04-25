import { Menu, Layout } from "antd";
import { Link, useLocation } from "react-router-dom";
import { adminRoutes } from "../../router/index";

const { Sider } = Layout;
const { SubMenu } = Menu;

export default function Sidebar({ collapsed }: { collapsed: boolean }) {
  const location = useLocation();

  return (
    <Sider collapsible collapsed={collapsed}>
      <div
        style={{
          color: "#fff",
          padding: 16,
          textAlign: "center",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        <Link to="/admin">ADMIN</Link>
      </div>

      <Menu theme="dark" mode="inline" selectedKeys={[location.pathname]}>
        {adminRoutes
          .filter((route) => route.path && route.meta)
          .map((route) => {
            const fullRoutePath = `/admin/${route.path}`;

            if (route.children) {
              return (
                <SubMenu
                  key={fullRoutePath}
                  icon={route.meta?.icon}
                  title={route.meta?.title}
                >
                  {route.children.map((child) => {
                    const fullChildPath = `${fullRoutePath}/${child.path}`;
                    return (
                      <Menu.Item key={fullChildPath}>
                        <Link to={fullChildPath}>{child.meta?.title}</Link>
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
    </Sider>
  );
}
