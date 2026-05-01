import { request } from "../utils/request";
import type { AuditLog, GetAuditLogParams } from "../types/auditLog";
import type { PaginatedResponse } from "../types/pagination";

export const auditLogApi = {
  getAuditLogs: (params: GetAuditLogParams): Promise<PaginatedResponse<AuditLog>> =>
    request.get("/audit-log", { params }),
};
