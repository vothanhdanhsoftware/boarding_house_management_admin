import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Nếu ĐÃ đăng nhập, tự động đẩy về trang dashboard
  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Nếu CHƯA đăng nhập thì cho xem trang login bình thường
  return children;
};