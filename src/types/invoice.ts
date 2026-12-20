import type { PaginatedResponse } from "./pagination";

export type InvoiceStatus = "PENDING" | "PARTIAL" | "PAID" | "OVERDUE" | "CANCELLED";
export type DecimalValue = string | number;

export type InvoiceRoom = { id: number; roomCode: string; name: string };
export type InvoiceTenant = { id: number; fullName: string };

export interface InvoiceServiceLine {
  id: number;
  serviceId: number;
  serviceName: string;
  serviceType: string | null;
  unit: string;
  unitPrice: DecimalValue;
  quantity: DecimalValue;
  amount: DecimalValue;
  prevReading: DecimalValue | null;
  currReading: DecimalValue | null;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  roomId: number;
  contractId: number;
  billingMonth: number;
  billingYear: number;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  paidDate: string | null;
  roomRent: DecimalValue;
  subtotal: DecimalValue;
  discount: DecimalValue;
  totalAmount: DecimalValue;
  paidAmount: DecimalValue;
  status: InvoiceStatus;
  note: string | null;
  services: InvoiceServiceLine[];
  contract: { id: number; contractNumber: string; room: InvoiceRoom; tenant: InvoiceTenant };
}

export interface InvoiceDetail extends Omit<Invoice, "contract"> {
  room: InvoiceRoom;
  contract: { id: number; contractNumber: string; tenant: InvoiceTenant };
  creator: { id: number; username: string | null } | null;
}

export interface InvoiceSummary {
  totalAmount: DecimalValue;
  paidAmount: DecimalValue;
  outstandingAmount: DecimalValue;
  openCount: number;
}

export interface InvoiceListResponse extends PaginatedResponse<Invoice> {
  summary: InvoiceSummary;
}

export interface InvoiceQuery {
  page: number;
  limit: number;
  search?: string;
  status?: InvoiceStatus;
  billingMonth?: number;
  billingYear?: number;
  roomId?: number;
}

export interface BillingPeriod {
  billingMonth: number;
  billingYear: number;
}

export interface BillingOption {
  id: number;
  contractNumber: string;
  room: InvoiceRoom;
  tenant: InvoiceTenant;
}

export interface BillingService {
  serviceId: number;
  serviceName: string;
  serviceType: string | null;
  unit: string;
  unitPrice: DecimalValue;
  previousReading: DecimalValue | null;
}

export interface BillingContext {
  room: InvoiceRoom;
  tenant: InvoiceTenant;
  contractNumber: string;
  monthlyRent: DecimalValue;
  dueDate: string;
  services: BillingService[];
}

export interface CreateInvoiceRequest extends BillingPeriod {
  roomId: number;
  electricCurrReading?: number;
  waterCurrReading?: number;
  note?: string;
}

export interface InvoicePayment {
  id: number;
  transactionCode: string | null;
  providerTransactionId: string | null;
  referenceNumber: string | null;
  amount: DecimalValue;
  status: string;
  paymentMethod: string | null;
  paymentMetadata: { provider?: string; paymentCode?: string } | null;
  transactionDate: string;
  description: string | null;
  creator: { id: number; username: string | null } | null;
}

export type SepayEventStatus = "RECEIVED" | "APPLIED" | "NEEDS_REVIEW" | "IGNORED";

export interface SepayEvent {
  providerTransactionId: string;
  status: SepayEventStatus;
  reason: string | null;
  gateway: string;
  transferType: string;
  amount: DecimalValue;
  paymentCode: string | null;
  referenceCode: string | null;
  transactionDate: string;
  receivedAt: string;
  transactionId: number | null;
  paymentSession: { invoice: { id: number; invoiceNumber: string; room: Omit<InvoiceRoom, "id"> } } | null;
}

export interface SepayEventQuery {
  page: number;
  limit: number;
  status?: SepayEventStatus;
  search?: string;
}
