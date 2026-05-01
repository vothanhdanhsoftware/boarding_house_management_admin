import { request } from "../utils/request";
import type { User } from "../types/user";
import type { PaginatedResponse } from "../types/pagination";
import type { GetUsersQuery } from "../types/user";

export const userApi = {
    getUsers: (query: GetUsersQuery): Promise<PaginatedResponse<User>> =>
        request.get("/users", { params: query }),

    getUserById: (id: number): Promise<User> =>
        request.get(`/users/${id}`),

    updateUserActive: (id: number, isActive: boolean): Promise<User> =>
        request.patch(`/users/${id}/active`, { isActive }),


}