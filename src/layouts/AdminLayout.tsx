import { Layout } from "antd";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../layouts/components/Navbar";
import Sidebar from "../layouts/components/SideBar";
import { usePermissionStore } from "../stores/permission.store";
import { useAuthStore } from "../stores/auth.store";

const { Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const toggle = () => setCollapsed(!collapsed);

  const accessRoutes = usePermissionStore((state) => state.accessRoutes);
  const generateRoutes = usePermissionStore((state) => state.generateRoutes);
  const setPermissions = usePermissionStore((state) => state.setPermissions);
  const permissions = useAuthStore((state) => state.permissions);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      setPermissions(permissions || []);
      generateRoutes();
    }
  }, [permissions, isAuthenticated, setPermissions, generateRoutes]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar collapsed={collapsed} routes={accessRoutes} />
      <Layout>
        <Navbar collapsed={collapsed} toggle={toggle} />
        <Content style={{ margin: 16 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
