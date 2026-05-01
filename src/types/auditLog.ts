
export const AuditLogType = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  CHANGE_STATUS: 'CHANGE_STATUS',
  PAYMENT: 'PAYMENT',
  TEXT: 'TEXT',
} as const;

export type AuditLogType = (typeof AuditLogType)[keyof typeof AuditLogType];

export const AuditLogModule = {
  USER: 'USER',
  STAFF: 'STAFF',
  TENANT: 'TENANT',
  ROOM: 'ROOM',
  ROOM_SERVICE: 'ROOM_SERVICE',
  CONTRACT: 'CONTRACT',
  INVOICE: 'INVOICE',
  SERVICE: 'SERVICE',
  TRANSACTION: 'TRANSACTION',
  BOARDING_HOUSE: 'BOARDING_HOUSE',
} as const;

export type AuditLogModule = (typeof AuditLogModule)[keyof typeof AuditLogModule];

export interface AuditLog {
  id: number;
  userId?: number;
  user?: {
    id: number;
    email: string;
    username: string;
  };
  createdAt: string;
  contentNew?: JSON;
  contentOld?: JSON;
  message?: string;
  module?: AuditLogModule;
  type?: AuditLogType;
}

export interface GetAuditLogParams {
  page?: number;
  limit?: number;
  search?: string;
  module?: AuditLogModule;
  type?: AuditLogType;
  startDate?: string;
  endDate?: string;
  userId?: number;
}
