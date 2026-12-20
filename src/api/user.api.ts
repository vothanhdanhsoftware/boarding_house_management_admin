import type { StatusSummary } from "../types/statusSummary";
import type { UserStatus } from "../types/user";
import { request } from "../utils/request";
import type { UpdateUserProfileCommand, User } from "../types/user";
import type { PaginatedResponse } from "../types/pagination";
import type { GetUsersQuery } from "../types/user";

export const userApi = {
  getSummary: (): Promise<StatusSummary<keyof typeof UserStatus>> =>
    request.get("/users/summary"),

    getUsers: (query: GetUsersQuery): Promise<PaginatedResponse<User>> =>
        request.get("/users", { params: query }),

    getUserById: (id: number): Promise<User> =>
        request.get(`/users/${id}`),

    getProfile: (): Promise<User> =>
        request.get(`/users/profile`),

    updateUserActive: (id: number, isActive: boolean): Promise<User> =>
        request.patch(`/users/${id}/active`, { isActive }),

    changePassword: (id: number, newPassword: string): Promise<User> =>
        request.patch(`/users/${id}/password`, { newPassword }),

    updateUserProfile: (id: number, command: UpdateUserProfileCommand): Promise<User> =>
        request.patch(`/users/${id}`, command),


}