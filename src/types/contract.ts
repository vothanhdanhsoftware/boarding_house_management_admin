import type { Room } from "./room";
import type { Tenant } from "./tenant";
import type { Staff } from "./staff";

export const ContractStatus = {
    ACTIVE: "ACTIVE",
    EXPIRED: "EXPIRED",
    TERMINATED: "TERMINATED",
    CANCELLED: "CANCELLED",
} as const;

export type ContractStatus = (typeof ContractStatus)[keyof typeof ContractStatus];

export interface Contract {
    id: number;
    contractNumber: string;
    roomId: number;
    tenantId: number;
    staffId?: number;
    startDate: string;
    endDcate: string;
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
}
