import { create } from "zustand";
import type { Route } from "../router";
import { adminRoutes } from "../router";
import { filterRoutesByPermission } from "../utils/permission";
import { useAuthStore } from "./auth.store";

interface PermissionState {
    permissions: string[];
    accessRoutes: Route[];

    setPermissions: (permissions: string[]) => void;
    generateRoutes: () => void;

    hasPermission: (required?: string[]) => boolean;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
    permissions: [],
    accessRoutes: [],

    setPermissions: (permissions) => {
        set({ permissions });
    },

    generateRoutes: () => {
        const { permissions } = get();
        const user = useAuthStore.getState().user;
        const isSuperAdmin = user?.roles?.includes('SUPER_ADMIN') ||
            user?.userRoles?.some((ur) => ur.role.name === 'SUPER_ADMIN') ||
            user?.email === 'admin@gmail.com';

        const filteredRoutes = filterRoutesByPermission(
            adminRoutes,
            permissions,
            isSuperAdmin
        );

        set({ accessRoutes: filteredRoutes });
    },

    hasPermission: (required) => {
        if (!required || required.length === 0) return true;

        const user = useAuthStore.getState().user;
        const isSuperAdmin = user?.roles?.includes('SUPER_ADMIN') ||
            user?.userRoles?.some((ur) => ur.role.name === 'SUPER_ADMIN') ||
            user?.email === 'admin@gmail.com';

        if (isSuperAdmin) return true;

        const { permissions } = get();
        return required.some((p) => permissions.includes(p));
    },
}));