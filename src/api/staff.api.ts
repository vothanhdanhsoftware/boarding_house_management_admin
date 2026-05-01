import { request } from "../utils/request"
import type { PaginatedResponse } from "../types/pagination"
import type { CreateStaffRequest, GetStaffParams, Staff, StaffStatus, UpdateStaffRequest } from "../types/staff"

export const staffApi = {
    getStaff: (params?: GetStaffParams): Promise<PaginatedResponse<Staff>> =>
        request.get("/staffs", { params }),

    getStaffById: (id: number): Promise<Staff> =>
        request.get(`/staffs/${id}`),

    createStaff: (data: CreateStaffRequest): Promise<void> =>
        request.post("/staffs/admin-create", data),

    updateStaffStatus: (id: number, status: StaffStatus): Promise<void> =>
        request.patch(`/staffs/${id}/status`, { status }),

    updateStaff: (id: number, data: UpdateStaffRequest): Promise<void> =>
        request.patch(`/staffs/${id}`, data),

    getProfile: () => request.get("/users/profile")

}