import { Menu, Layout } from "antd";
import { Link, useLocation } from "react-router-dom";
import { adminRoutes } from "../../routes/adminRoutes";

const { Sider } = Layout;
const { SubMenu } = Menu;

export default function Sidebar({ collapsed }: { collapsed: boolean }) {
    const location = useLocation();

    return (
        <Sider collapsible collapsed={collapsed}>
            <div style={{ color: "#fff", padding: 16, textAlign: "center" }}>ADMIN</div>

            <Menu
                theme="dark"
                mode="inline"
                selectedKeys={[location.pathname]}
            >
                {adminRoutes.map((route) => {
                    if (route.children) {
                        return (
                            <SubMenu key={route.path} icon={route.icon} title={route.title}>
                                {route.children.map((child) => (
                                    <Menu.Item key={`${route.path}/${child.path}`}>
                                        <Link to={`${route.path}/${child.path}`}>
                                            {child.title}
                                        </Link>
                                    </Menu.Item>
                                ))}
                            </SubMenu>
                        );
                    }

                    return (
                        <Menu.Item key={route.path} icon={route.icon}>
                            <Link to={route.path}>{route.title}</Link>
                        </Menu.Item>
                    );
                })}
            </Menu>
        </Sider>
    );
}