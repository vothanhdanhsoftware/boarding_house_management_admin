import { request } from "../utils/request";
import type { User } from "../types/user";
import type { PaginatedResponse } from "../types/pagination";
import type { GetUsersQuery } from "../types/user";

export const userApi = {
    getUsers: (query: GetUsersQuery): Promise<PaginatedResponse<User>> =>
        request({
            url: "/users",
            method: "get",
            params: query,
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