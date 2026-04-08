import { Layout } from "antd";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../layouts/components/Navbar";
import Sidebar from "../layouts/components/SideBar";

const { Content } = Layout;

export default function AdminLayout() {
    const [collapsed, setCollapsed] = useState(false);

    const toggle = () => setCollapsed(!collapsed);

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sidebar collapsed={collapsed} />
            <Layout>
                <Navbar collapsed={collapsed} toggle={toggle} />
                <Content style={{ margin: 16 }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
}