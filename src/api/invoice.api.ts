import { request } from "../utils/request";
import type {
  BillingContext,
  BillingOption,
  BillingPeriod,
  CreateInvoiceRequest,
  InvoiceDetail,
  InvoiceListResponse,
  InvoicePayment,
  InvoiceQuery,
  SepayEvent,
  SepayEventQuery,
} from "../types/invoice";
import type { PaginatedResponse } from "../types/pagination";

export const invoiceApi = {
  list: (params: InvoiceQuery): Promise<InvoiceListResponse> =>
    request.get("/invoice", { params }),
  detail: (id: number): Promise<InvoiceDetail> => request.get(`/invoice/${id}`),
  billingOptions: (): Promise<BillingOption[]> =>
    request.get("/invoice/billing-options"),
  billingContext: (
    roomId: number,
    period: BillingPeriod,
  ): Promise<BillingContext> =>
    request.get(`/invoice/billing-context/${roomId}`, { params: period }),
  create: (data: CreateInvoiceRequest): Promise<{ id: number }> =>
    request.post("/invoice", data),
  payments: (id: number): Promise<InvoicePayment[]> =>
    request.get(`/transaction/${id}/invoice-payments`),
  recordCashPayment: (
    invoiceId: number,
    amount: number,
    idempotencyKey: string,
  ): Promise<{ message: string }> =>
    request.post(
      `/transaction/${invoiceId}/payment`,
      { amount, paymentMethod: "CASH" },
      {
        headers: { "Idempotency-Key": idempotencyKey },
      },
    ),
  sepayEvents: (
    params: SepayEventQuery,
  ): Promise<PaginatedResponse<SepayEvent>> =>
    request.get("/transaction/sepay/events", { params }),
};
