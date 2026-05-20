import { request } from "../utils/request"
import type { LoginRequest, LoginResponse, UpdatePasswordCommand } from "../types/auth"

export const authApi = {
    login: (data: LoginRequest): Promise<LoginResponse> =>
        request.post("/auth/login", data),

    refreshToken: () =>
        request({
            url: "/auth/refresh",
            method: "post",
        }),

    logout: () =>
        request({
            url: "/auth/logout",
            method: "post",
        }),

    updatePassword: (data: UpdatePasswordCommand) =>
        request({
            url: "/auth/update-password",
            method: "post",
            data,
        }),

}