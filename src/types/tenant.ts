import type { User } from "./user";

export const TenantStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  BLACKLISTED: "BLACKLISTED",
} as const;

export type TenantStatus = (typeof TenantStatus)[keyof typeof TenantStatus];

export const TenantStatusLabel = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
  BLACKLISTED: "Danh sách đen",
} satisfies Record<TenantStatus, string>;

export interface TenantImage {
  id: number;
  tenantId: number;
  url: string;
  label?: string;
}

export interface Tenant {
  id: number;
  userId: number;
  user: User;
  fullName: string;
  phone: string;
  email: string;
  idNumber: string;
  address?: string;
  permanentAddress?: string;
  dateOfBirth?: string;
  gender?: string;
  note?: string;
  status: TenantStatus;
  avatarUrl?: string;
  tenantImages?: TenantImage[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantRequest {
  fullName: string;
  idNumber: string;
  phone: string;
  username: string;
  email: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  note?: string;
  avatarUrl?: string;
  idCardImages?: string[];
}

export interface UpdateTenantRequest {
  fullName?: string;
  gender?: string;
  dateOfBirth?: string;
  idNumber?: string;
  phone?: string;
  email?: string;
  username?: string;
  address?: string;
  note?: string;
  avatarUrl?: string;
  idCardImages?: string[];
}

export interface GetTenantParams {
  status?: TenantStatus;
  fullName?: string;
  phone?: string;
  email?: string;
  page?: number;
  limit?: number;
  search?: string;
  gender?: string;
  createdAt?: string;
}
