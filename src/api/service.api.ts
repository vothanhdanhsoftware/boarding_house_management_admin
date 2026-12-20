import { request } from "../utils/request";
import type {
    Service,
    CreateServiceRequest,
    UpdateServiceRequest,
    ServiceQueryRequest,
    ServiceSummary
} from "../types/service";
import type { PaginatedResponse } from "../types/pagination";

export const serviceApi = {
    getServices: (params: ServiceQueryRequest = {}): Promise<PaginatedResponse<Service>> =>
        request({
            url: "/service",
            method: "get",
            params
        }),

    getServiceSummary: (): Promise<ServiceSummary> =>
        request({
            url: "/service/summary",
            method: "get",
        }),

    getServiceById: (id: number): Promise<Service> =>
        request({
            url: `/service/${id}`,
            method: "get",
        }),

    createService: (data: CreateServiceRequest): Promise<Service> =>
        request({
            url: "/service",
            method: "post",
            data,
        }),

    updateService: (id: number, data: UpdateServiceRequest): Promise<Service> =>
        request({
            url: `/service/${id}`,
            method: "patch",
            data,
        }),

    updateServiceStatus: (id: number): Promise<Service> =>
        request({
            url: `/service/${id}/status`,
            method: "patch",
        }),

    deleteService: (id: number): Promise<void> =>
        request({
            url: `/service/${id}`,
            method: "delete",
        }),
};
