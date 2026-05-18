import { request } from "../utils/request";
import type { Contract, CreateContractRequest, ContractQuery } from "../types/contract";
import type { PaginatedResponse } from "../types/pagination";

export const contractApi = {
    getContracts: (params?: ContractQuery): Promise<PaginatedResponse<Contract>> =>
        request.get("/contract", { params }),

    getContractById: (id: number): Promise<Contract> =>
        request.get(`/contract/${id}`),

    createContract: (data: CreateContractRequest): Promise<Contract> =>
        request.post("/contract", data),

    addCoTenant: (data: {
        contractId: number;
        fullName: string;
        idNumber: string;
        phone: string;
        dateOfBirth?: string;
        gender?: string;
        note?: string;
    }) => request.post("/contract/tenant", data),

    uploadSignature: (data: { contractId: number; tenantSignatureUrl: string }) =>
        request.post("/contract/upload-signature", data),

    confirmContract: (id: number): Promise<Contract> =>
        request.patch(`/contract/${id}/confirm`),
};
