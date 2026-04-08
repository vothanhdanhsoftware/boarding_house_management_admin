import { DashboardOutlined, HomeOutlined, UserOutlined } from "@ant-design/icons";

export const adminRoutes = [
    {
        path: "/admin/dashboard",
        title: "Dashboard",
        icon: <DashboardOutlined />,
    },
    {
        path: "/admin/rooms",
        title: "Phòng",
        icon: <HomeOutlined />,
        children: [
            {
                path: "/admin/rooms/list",
                title: "Danh sách phòng",
            },
            {
                path: "/admin/rooms/create",
                title: "Thêm phòng",
            },
        ],
    },
    {
        path: "/admin/staffs",
        title: "Nhân viên",
        icon: <UserOutlined />,
    },
    {
        path: "/admin/tenants",
        title: "Người thuê",
        icon: <UserOutlined />,
    },
];