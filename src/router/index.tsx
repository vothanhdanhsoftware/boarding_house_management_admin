import { Navigate, createBrowserRouter } from "react-router-dom";
import { HomeOutlined, UserOutlined } from "@ant-design/icons";
import { DashboardOutlined } from "@ant-design/icons";
import Dashboard from "../pages/Dashboard/DashboardPage";
import AdminLayout from "../layouts/AdminLayout";
import Rooms from "../pages/Room/RoomPage";
import StaffPage from "../pages/Staff/StaffPage";
import Tenants from "../pages/Tenant/TenantPage";
import LoginPage from "../pages/Login/LoginPage";
import { NotFoundPage } from "../pages/404/NotFoundPage";
import { ServicePage } from "../pages/Service/ServicePage";

export interface Route {
  path?: string;
  element?: React.ReactNode;
  children?: Route[];
  description?: string;
  breadcrumb?: string;
  isAccess?: boolean;
  checkIsAdmin?: boolean;
  hidden?: boolean;
  featureRoles?: string[];
  name?: string;
  meta?: {
    title?: string;
    icon?: React.ReactNode;
  };
}

export const adminRoutes: Route[] = [
  {
    path: "dashboard",
    element: <Dashboard />,
    meta: {
      title: "Dashboard",
      icon: <DashboardOutlined />,
    },
  },
  {
    path: "staff",
    meta: {
      title: "Nhân viên",
      icon: <UserOutlined />,
    },
    children: [
      {
        path: "list",
        element: <StaffPage />,
        meta: { title: "Danh sách nhân viên" },
      },
      {
        path: "create",
        element: <div>Create Staff</div>,
        meta: { title: "Thêm nhân viên" },
      },
    ],
  },
  {
    path: "rooms",
    meta: {
      title: "Phòng",
      icon: <HomeOutlined />,
    },
    children: [
      {
        path: "list",
        element: <Rooms />,
        meta: { title: "Danh sách phòng" },
      },
      {
        path: "create",
        element: <div>Create Room</div>,
        meta: { title: "Thêm phòng" },
      },
    ],
  },
  {
    path: "services",
    meta: {
      title: "Dịch vụ",
      icon: <HomeOutlined />,
    },
    children: [
      {
        path: "list",
        element: <ServicePage />,
        meta: { title: "Danh sách dịch vụ" },
      },
      {
        path: "create",
        element: <div>Create Service</div>,
        meta: { title: "Thêm dịch vụ" },
      },
    ],
  },
  {
    path: "tenants",
    meta: {
      title: "Khách thuê",
      icon: <UserOutlined />,
    },
    children: [
      {
        path: "list",
        element: <Tenants />,
        meta: { title: "Danh sách khách thuê" },
      },
      {
        path: "create",
        element: <div>Create Tenant</div>,
        meta: { title: "Thêm khách thuê" },
      },
    ],
  },
];

export const router = createBrowserRouter([
  {
    path: "/admin",
    element: <AdminLayout />,
    children: adminRoutes,
  },

  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <Navigate to="/admin" replace />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
