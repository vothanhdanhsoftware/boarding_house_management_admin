import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";
import { usePermissionStore } from "../stores/permission.store";

export const ProtectedRoute = ({
  children,
  requiredPermissions,
}: {
  children: React.ReactNode;
  requiredPermissions?: string[];
}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasPermission = usePermissionStore((state) => state.hasPermission);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredPermissions && !hasPermission(requiredPermissions)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};
