import type { StatusSummary } from "../types/statusSummary";
import type { TenantStatus } from "../types/tenant";
import { request } from "../utils/request";
import type {
  CreateTenantRequest,
  UpdateTenantRequest,
  Tenant,
  GetTenantParams,
} from "../types/tenant";
import type { PaginatedResponse } from "../types/pagination";

export const tenantApi = {
  getSummary: (): Promise<StatusSummary<TenantStatus>> =>
    request.get("/tenant/summary"),

  getTenants: (
    params?: GetTenantParams
  ): Promise<PaginatedResponse<Tenant>> =>
    request.get("/tenant", { params }),
  getTenantById: (id: number) => request.get<Tenant>(`/tenant/${id}`),
  createTenant: (data: CreateTenantRequest) =>
    request.post("/tenant", data),
  updateTenant: (id: number, data: UpdateTenantRequest) =>
    request.patch(`/tenant/${id}`, data),
  deleteTenant: (id: number) => request.delete(`/tenant/${id}`),
  updateStatus: (id: number, status: string) =>
    request.patch(`/tenant/${id}/status`, { status }),
};
