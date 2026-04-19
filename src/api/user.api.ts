import { request } from "../utils/request";
import type { User } from "../types/user";
import type { PaginatedResponse } from "../types/pagination";

export const userApi = {
    getUsers: (): Promise<PaginatedResponse<User>> =>
        request({
            url: "/users",
            method: "get",
        }),

    getUserById: (id: number): Promise<User> =>
        request({
            url: `/users/${id}`,
            method: "get",
        }),

    updateUserActive: (id: number, isActive: boolean): Promise<User> =>
        request({
            url: `/users/${id}/active`,
            method: "patch",
            data: { isActive },
        }),


}