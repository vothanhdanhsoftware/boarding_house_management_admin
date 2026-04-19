import { Navigate, createBrowserRouter } from "react-router-dom";
import {
  BarChartOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  HomeOutlined,
  MessageOutlined,
  ProductOutlined,
  SettingOutlined,
  ToolOutlined,
  UserOutlined,
} from "@ant-design/icons";
import Dashboard from "../pages/Dashboard/DashboardPage";
import AdminLayout from "../layouts/AdminLayout";
import { RoomPage } from "../pages/Room/RoomPage";
import StaffPage from "../pages/Staff/StaffPage";
import LoginPage from "../pages/Login/LoginPage";
import { NotFoundPage } from "../pages/404/NotFoundPage";
import { ServicePage } from "../pages/Service/ServicePage";
import TenantPage from "../pages/Tenant/TenantPage";
import ProfilePage from "../pages/Profile/ProfilePage";
import { UserPage } from "../pages/User/UserPage";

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
      icon: <BarChartOutlined />,
    },
  },
  {
    path: "users",
    element: <UserPage />,
    meta: {
      title: "Người dùng",
      icon: <UserOutlined />,
    },
  },
  {
    path: "staffs",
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
    path: "tenants",
    meta: {
      title: "Khách thuê",
      icon: <UserOutlined />,
    },
    element: <TenantPage />,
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
        element: <RoomPage />,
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
      icon: <ProductOutlined />,
    },
    element: <ServicePage />,
  },
  {
    path: "contracts",
    meta: {
      title: "Hợp đồng",
      icon: <FileDoneOutlined />,
    },
    element: <TenantPage />,
  },
  {
    path: "chat",
    meta: {
      title: "Chat",
      icon: <MessageOutlined />,
    },
  },
  {
    path: "cash-report",
    meta: {
      title: "Báo cáo sự cố",
      icon: <ToolOutlined />,
    },
  },
  {
    path: "activity-history",
    meta: {
      title: "Lịch sử hoạt động",
      icon: <HistoryOutlined />,
    },
  },
  {
    path: "settings",
    meta: {
      title: "Cài đặt chung",
      icon: <SettingOutlined />,
    },
  },
  {
    path: "profile",
    element: <ProfilePage />,
    meta: {
      title: "Thông tin cá nhân",
      icon: <UserOutlined />,
    },
    hidden: true,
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
