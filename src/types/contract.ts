import type { Tenant } from "./tenant";
import type { Staff } from "./staff";
import type { User } from "./user";
import type { Room } from "./room";

export const ContractStatus = {
  DRAFT: "DRAFT",
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  EXPIRED: "EXPIRED",
  TERMINATED: "TERMINATED",
} as const;

export type ContractStatus =
  (typeof ContractStatus)[keyof typeof ContractStatus];

export interface CoTenant {
  id: number;
  contractId: number;
  idNumber?: string;
  fullName: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  note?: string;
  createdAt: string;
}

export interface CreateCoTenantDto {
  contractId: number;
  fullName: string;
  idNumber?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  note?: string;
}

export interface ContractService {
  id: number;
  contractId: number;
  serviceId: number;
  serviceName: string;
  unit: string;
  unitPrice: number;
  serviceType?: string;
  isActive: boolean;
}

export interface Contract {
  id: number;
  contractNumber: string;
  roomId: number;
  tenantId: number;
  staffId?: number;
  startDate: string;
  endDate: string;
  actualEndDate?: string;
  durationMonths: number;
  monthlyRent: number;
  depositAmount: number;
  depositPaid: boolean;
  paymentDueDay: number;
  maxOccupants?: number;
  contractFileUrl?: string;
  tenantSignatureUrl?: string;
  tenantSignedAt?: string;
  status: ContractStatus;
  terms?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
  room?: Room;
  tenant?: Tenant;
  staff?: Staff;
  creator?: User;
  updater?: User;
  deleter?: User;
  coTenants?: CoTenant[];
  contractServices?: ContractService[];
}

export interface CreateContractRequest {
  roomId: number;
  tenantId: number;
  startDate: string;
  durationMonths: number;
  depositAmount?: number;
  depositPaid?: boolean;
  paymentDueDay?: number;
  maxOccupants?: number;
  contractFileUrl?: string;
  terms?: string;
  note?: string;
  services: {
    serviceId: number;
  }[];
}

export interface ContractQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ContractStatus;
  roomId?: number;
  tenantId?: number;
  fromDate?: string;
  toDate?: string;
}

export interface ContractSummary {
  total: number;
  draft: number;
  pending: number;
  active: number;
  expired: number;
  terminated: number;
}
