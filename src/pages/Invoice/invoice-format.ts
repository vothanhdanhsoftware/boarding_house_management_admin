import axios from "axios";
import type { DecimalValue, Invoice, InvoiceDetail, InvoiceStatus, SepayEventStatus } from "../../types/invoice";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 2 });
const decimal = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 3 });
const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });
const dateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export const formatMoney = (value: DecimalValue) => money.format(Number(value));
export const formatQuantity = (value: DecimalValue) => decimal.format(Number(value));
export const formatDate = (value: string) => date.format(new Date(value));
export const formatDateTime = (value: string) => dateTime.format(new Date(value));
export const formatPeriod = (month: number, year: number) => `${String(month).padStart(2, "0")}/${year}`;

export function balanceOf(invoice: Pick<Invoice | InvoiceDetail, "totalAmount" | "paidAmount" | "status">) {
  if (invoice.status === "CANCELLED" || invoice.status === "PAID") return 0;
  return Math.max(0, Math.round((Number(invoice.totalAmount) - Number(invoice.paidAmount)) * 100) / 100);
}

export const invoiceStatuses: Record<InvoiceStatus, { label: string; color: string }> = {
  PENDING: { label: "Chưa thanh toán", color: "gold" },
  PARTIAL: { label: "Thanh toán một phần", color: "blue" },
  PAID: { label: "Đã thanh toán", color: "green" },
  OVERDUE: { label: "Quá hạn", color: "red" },
  CANCELLED: { label: "Đã hủy", color: "default" },
};

export const sepayStatuses: Record<SepayEventStatus, { label: string; color: string }> = {
  RECEIVED: { label: "Đã tiếp nhận", color: "blue" },
  APPLIED: { label: "Đã đối soát", color: "green" },
  NEEDS_REVIEW: { label: "Cần kiểm tra", color: "orange" },
  IGNORED: { label: "Đã bỏ qua", color: "default" },
};

export const sepayReasons: Record<string, string> = {
  OUTGOING_TRANSFER: "Giao dịch tiền ra",
  PAYMENT_CODE_NOT_FOUND: "Không tìm thấy mã thanh toán",
  RECEIVING_ACCOUNT_MISMATCH: "Sai tài khoản nhận",
  OUTSIDE_SESSION_WINDOW: "Ngoài thời hạn mã QR",
  AMOUNT_MISMATCH: "Số tiền không khớp",
  INVOICE_CLOSED: "Hóa đơn đã đóng",
  BALANCE_CHANGED: "Số dư hóa đơn đã thay đổi",
};

const units: Record<string, string> = { KWH: "kWh", M3: "m³", MONTH: "tháng", PERSON: "người", VEHICLE: "xe", TIME: "lần" };
export const unitLabel = (unit: string) => units[unit] ?? unit;

export function errorMessage(error: unknown, fallback = "Không thể kết nối với máy chủ. Vui lòng thử lại.") {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) {
      const details = message.flatMap((item) => typeof item === "string" ? [item] : item.message ?? []);
      if (details.length) return details.join(". ");
    }
  }
  return fallback;
}
