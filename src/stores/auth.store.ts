import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../types/user";
import { usePermissionStore } from "./permission.store";

interface AuthState {
    user: User | null;
    access_token: string | null;
    permissions: string[];
    isAuthenticated: boolean;

    setAuth: (user: User, access_token: string, permissions: string[]) => void;
    setUser: (user: User) => void;
    setAccessToken: (token: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            access_token: null,
            permissions: [],
            isAuthenticated: false,

            setAuth: (user: User, access_token: string, permissions: string[]) => {
                set({
                    user,
                    access_token,
                    permissions,
                    isAuthenticated: true,
                });

                usePermissionStore.getState().setPermissions(permissions || []);
                usePermissionStore.getState().generateRoutes();

                console.log(useAuthStore.getState().permissions)
            },

            setUser: (user: User) => {
                set((state) => ({
                    ...state,
                    user
                }));
            },

            setAccessToken: (token: string) => {
                set((state) => ({
                    ...state,
                    access_token: token
                }));
            },

            logout: () => {
                set((state) => ({
                    ...state,
                    user: null,
                    access_token: null,
                    isAuthenticated: false,
                }));

                usePermissionStore.setState({
                    permissions: [],
                    accessRoutes: [],
                });
            },
        }),
        {
            name: "auth-storage",
        }
    )
)
