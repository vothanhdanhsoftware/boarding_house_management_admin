import { Menu, Layout } from "antd";
import { Link, useLocation } from "react-router-dom";
import type { Route } from "../../router";

const { Sider } = Layout;
const { SubMenu } = Menu;

export default function Sidebar({
  routes,
  collapsed,
}: {
  routes: Route[];
  collapsed: boolean;
}) {
  const location = useLocation();

  return (
    <Sider
      collapsible={false}
      collapsed={collapsed}
      style={{
        flex: "1 1 auto",
        minHeight: 0,
        overflowY: "auto",
        background: "#001529",
      }}
    >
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
                  {route.children
                    .filter(
                      (child) => child.path && child.meta && !child.hidden,
                    )
                    .map((child) => {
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
