import type { Route } from "../router";

export const filterRoutesByPermission = (
    routes: Route[],
    permissions: string[] = [],
    isSuperAdmin: boolean = false
): Route[] => {
    return routes
        .map((route) => {
            let filteredChildren = [];
            if (route.children) {
                filteredChildren = filterRoutesByPermission(route.children, permissions, isSuperAdmin);
            }

            const hasPermission = isSuperAdmin || !route.permissions || route.permissions.some((p) => permissions.includes(p));

            if (!hasPermission) return null;

            return {
                ...route,
                children: filteredChildren,
            };
        })
        .filter(Boolean) as Route[];
};