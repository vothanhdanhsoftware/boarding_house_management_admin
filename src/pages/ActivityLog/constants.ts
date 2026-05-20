import { AuditLogModule, AuditLogType } from "../../types/auditLog";

export const ModuleLabel: Record<AuditLogModule, string> = {
  [AuditLogModule.USER]: "Người dùng",
  [AuditLogModule.STAFF]: "Nhân viên",
  [AuditLogModule.TENANT]: "Khách thuê",
  [AuditLogModule.ROOM]: "Phòng",
  [AuditLogModule.ROOM_SERVICE]: "Dịch vụ phòng",
  [AuditLogModule.CONTRACT]: "Hợp đồng",
  [AuditLogModule.INVOICE]: "Hóa đơn",
  [AuditLogModule.SERVICE]: "Dịch vụ",
  [AuditLogModule.TRANSACTION]: "Giao dịch",
  [AuditLogModule.BOARDING_HOUSE]: "Nhà trọ",
};

export const TypeLabel: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "Thêm mới",
  [AuditLogType.UPDATE]: "Cập nhật",
  [AuditLogType.DELETE]: "Xóa",
  [AuditLogType.LOGIN]: "Đăng nhập",
  [AuditLogType.LOGOUT]: "Đăng xuất",
  [AuditLogType.CHANGE_STATUS]: "Đổi trạng thái",
  [AuditLogType.PAYMENT]: "Thanh toán",
  [AuditLogType.TEXT]: "Ghi chú",
};

export const TypeColor: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "green",
  [AuditLogType.UPDATE]: "blue",
  [AuditLogType.DELETE]: "red",
  [AuditLogType.LOGIN]: "cyan",
  [AuditLogType.LOGOUT]: "volcano",
  [AuditLogType.CHANGE_STATUS]: "purple",
  [AuditLogType.PAYMENT]: "gold",
  [AuditLogType.TEXT]: "default",
};