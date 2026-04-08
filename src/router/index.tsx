import { createBrowserRouter, Navigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/Dashboard/DashboardPage";
import Rooms from "../pages/Room/RoomPage";
import Tenants from "../pages/Tenant/TenantPage";
import StaffPage from "../pages/Staff/StaffPage";
import LoginPage from "../pages/Auth/LoginPage";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/admin/dashboard" />,
    },
    {
        path: "/login",
        element: <LoginPage />,
    },
    {
        path: "/admin",
        element: <AdminLayout />,
        children: [
            {
                path: "dashboard",
                element: <Dashboard />,
            },
            {
                path: "rooms/list",
                element: <Rooms />,
            },
            {
                path: "staff/list",
                element: <StaffPage />,
            },
            {
                path: "tenants",
                element: <Tenants />,
            },
        ],
    },
]);


export default router;