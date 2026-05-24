import { Layout, Drawer } from "antd";
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../layouts/components/Navbar";
import Sidebar from "../layouts/components/SideBar";
import { usePermissionStore } from "../stores/permission.store";
import { useAuthStore } from "../stores/auth.store";
import { useIsMobile } from "../hooks/useIsMobile";

const { Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useIsMobile();
  const setOpenSidebar = (open: boolean) => {
    setMobileOpen(open);
  };
  const location = useLocation();
  const [prevPath, setPrevPath] = useState(location.pathname);
  const [prevIsMobile, setPrevIsMobile] = useState(isMobile);

  // Chuẩn React 18: Reset state trực tiếp trong lúc render khi chuyển trang hoặc đổi sang màn hình lớn,
  // tránh dùng useEffect gây cascading renders (bị linter cảnh báo).
  if (location.pathname !== prevPath || isMobile !== prevIsMobile) {
    setPrevPath(location.pathname);
    setPrevIsMobile(isMobile);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }

  // Toggle: desktop → collapse sidebar | mobile → mở/đóng drawer
  const handleToggle = () => {
    if (isMobile) setMobileOpen((prev) => !prev);
    else setCollapsed((prev) => !prev);
  };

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
    <Layout style={{ height: "100vh", overflow: "hidden" }}>
      {/* Desktop: Sidebar bình thường */}
      {!isMobile && <Sidebar collapsed={collapsed} routes={accessRoutes} />}

      {/* Mobile: Sidebar trong Drawer overlay */}
      {isMobile && (
        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          width={240}
          bodyStyle={{
            padding: 0,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            background: "#ffffff",
          }}
          headerStyle={{ display: "none" }}
        >
          <Sidebar
            collapsed={false}
            routes={accessRoutes}
            isDrawer
            onClose={() => setOpenSidebar(false)}
          />
        </Drawer>
      )}

      <Layout
        style={{ overflowY: "auto", display: "flex", flexDirection: "column" }}
      >
        <Navbar
          collapsed={isMobile ? !mobileOpen : collapsed}
          toggle={handleToggle}
        />
        <Content style={{ margin: 8, flex: "1 1 auto" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
