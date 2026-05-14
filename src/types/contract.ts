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

export type ContractStatus = (typeof ContractStatus)[keyof typeof ContractStatus];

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
