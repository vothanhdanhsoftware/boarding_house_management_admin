import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import {
  AppstoreOutlined,
  BarChartOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  HomeOutlined,
  MessageOutlined,
  ProductOutlined,
  SettingOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined,
} from "@ant-design/icons";
import Dashboard from "../pages/Dashboard/DashboardPage";
import AdminLayout from "../layouts/AdminLayout";
import { RoomPage } from "../pages/Room/RoomPage";
import LoginPage from "../pages/Login/LoginPage";
import { NotFoundPage } from "../pages/404/NotFoundPage";
import { ServicePage } from "../pages/Service/ServicePage";
import TenantPage from "../pages/Tenant/TenantPage";
import ProfilePage from "../pages/Profile/ProfilePage";
import { UserPage } from "../pages/User/UserPage";
import { StaffPage } from "../pages/Staff/StaffPage";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { InvoicePage } from "../pages/Invoice/InvoicePage";
import { ActivityLogPage } from "../pages/ActivityLog/ActivityLogPage";
import { ContractPage } from "../pages/Contract/ContractPage";
import { ContractCreate } from "../pages/Contract/ContractCreate";
import { ContractDetal } from "../pages/Contract/ContractDetal";
import { ChatPage } from "../pages/Chat/ChatPage";
import { PublicRoute } from "../components/PublicRoute";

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
  permissions?: string[];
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
    permissions: ["system:manage_users"],
  },
  {
    path: "staffs",
    meta: {
      title: "Nhân viên",
      icon: <TeamOutlined />,
    },
    element: <StaffPage />,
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
    element: <RoomPage />,
    permissions: ["room:read"],
  },
  {
    path: "invoices",
    meta: {
      title: "Hóa đơn điện nước",
      icon: <ProductOutlined />,
    },
    element: <InvoicePage />,
  },
  {
    path: "services",
    meta: {
      title: "Dịch vụ",
      icon: <AppstoreOutlined />,
    },
    element: <ServicePage />,
  },
  {
    path: "contracts",
    meta: {
      title: "Hợp đồng",
      icon: <FileDoneOutlined />,
    },
    element: <Outlet />,
    children: [
      {
        path: "list",
        meta: {
          title: "Danh sách hợp đồng",
        },
        element: <ContractPage />,
      },
      {
        path: "create",
        meta: {
          title: "Tạo hợp đồng",
        },
        element: <ContractCreate />,
      },
      {
        path: ":id",
        meta: {
          title: "Chi tiết hợp đồng",
        },
        element: <ContractDetal />,
        hidden: true,
      },
    ],
  },
  {
    path: "chat",
    meta: {
      title: "Chat",
      icon: <MessageOutlined />,
    },
    element: <ChatPage />,
  },
  {
    path: "assets",
    meta: {
      title: "Tài sản",
      icon: <ToolOutlined />,
    },
    element: (
      <div className="flex items-center justify-center h-[80vh] w-full">
        Tính năng đang phát triển...
      </div>
    ),
  },
  {
    path: "activity-history",
    element: <ActivityLogPage />,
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
    element: (
      <div className="flex items-center justify-center h-[80vh] w-full">
        Tính năng đang phát triển...
      </div>
    ),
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
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: adminRoutes,
  },
  {
    path: "/login",
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: "/",
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
