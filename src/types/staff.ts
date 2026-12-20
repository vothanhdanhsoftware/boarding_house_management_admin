import type { User } from "./user";

export interface Staff {
    id: number;
    userId: number;
    boardingHouseId: number;
    fullName: string;
    phone: string;
    idNumber: string;
    dateOfBirth: Date;
    gender: string;
    address: string;
    position: string;
    salary: number;
    startDate: Date;
    endDate: Date;
    note: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
    user: User;
}

export const StaffStatus = {
    ACTIVE: "ACTIVE",
    INACTIVE: "INACTIVE",
    RESIGNED: "RESIGNED",
} as const;

export type StaffStatus = (typeof StaffStatus)[keyof typeof StaffStatus];

export const StaffStatusLabel = {
    ACTIVE: "Hoạt động",
    INACTIVE: "Ngừng hoạt động",
    RESIGNED: "Đã nghỉ việc",
} as const;

export type StaffStatusLabel = (typeof StaffStatusLabel)[keyof typeof StaffStatusLabel];

export const StaffColorPosition = {
    "Quản lý": "blue",
    "Thu tiền phòng": "green",
} as const;

export type StaffColorPosition = (typeof StaffColorPosition)[keyof typeof StaffColorPosition];

export const StaffPosition = {
    MANAGER: "MANAGER",
    CASHIER: "CASHIER",
    MAINTENANCE: "MAINTENANCE",
} as const;

export type StaffPosition = (typeof StaffPosition)[keyof typeof StaffPosition];

export const StaffPositionLabel = {
    MANAGER: "Quản lý",
    CASHIER: "Thu tiền phòng",
    MAINTENANCE: "Bảo trì",
} as const;

export type StaffPositionLabel = (typeof StaffPositionLabel)[keyof typeof StaffPositionLabel];

export interface CreateStaffRequest {
    username: string;
    fullName: string;
    phone: string;
    position: string;
    startDate: Date;
}

export interface UpdateStaffRequest {
    username: string;
    fullName: string;
    idNumber: string;
    phone: string;
    dateOfBirth: Date;
    gender: string;
    address: string;
    position: string;
    startDate: Date;
    endDate: Date;
    note: string;
}

export interface GetStaffParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    position?: string;
    startDate?: string;
    endDate?: string;
    createdAt?: string;
}