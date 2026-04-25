import { request } from "../utils/request"
import type { PaginatedResponse } from "../types/pagination"
import type { CreateStaffRequest, GetStaffParams, Staff, StaffStatus, UpdateStaffRequest } from "../types/staff"

export const staffApi = {
    getStaff: (params?: GetStaffParams): Promise<PaginatedResponse<Staff>> =>
        request({
            url: "/staffs",
            method: "get",
            params
        }),
    getStaffById: (id: number): Promise<Staff> =>
        request({
            url: `/staffs/${id}`,
            method: "get"
        }),
    createStaff: (data: CreateStaffRequest): Promise<void> =>
        request({
            url: "/staffs/admin-create",
            method: "post",
            data
        }),
    updateStaffStatus: (id: number, status: StaffStatus): Promise<void> =>
        request({
            url: `/staffs/${id}/status`,
            method: "patch",
            data: { status }
        }),
    updateStaff: (id: number, data: UpdateStaffRequest): Promise<void> =>
        request({
            url: `/staffs/${id}`,
            method: "patch",
            data
        }),
    getProfile: () =>
        request({
            url: "/users/profile",
            method: "get"
        })

}