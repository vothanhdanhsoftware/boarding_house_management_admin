import { ContractStatus } from "../../types/contract";

export const queryKeys = {
  rooms: ["rooms"] as const,
  tenants: ["tenants"] as const,

  contracts: {
    all: ["contracts"] as const,
    summary: ["contracts", "summary"] as const,
    list: (params: {
      page: number;
      pageSize: number;
      search: string;
      roomId?: number;
      tenantId?: number;
      status?: ContractStatus;
      startDate?: string;
      endDate?: string;
    }) =>
      [
        ...queryKeys.contracts.all,
        params.page,
        params.pageSize,
        params.search,
        params.roomId,
        params.tenantId,
        params.status,
        params.startDate,
        params.endDate,
      ] as const,
  },
};
