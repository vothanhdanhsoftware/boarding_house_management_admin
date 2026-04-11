import { request } from "../utils/request";
import type {
    Service,
    CreateServiceRequest,
    UpdateServiceRequest,
    PaginatedResponse
} from "../types/service";

export const serviceApi = {
    getServices: (): Promise<PaginatedResponse<Service>> =>
        request({
            url: "/service",
            method: "get",
        }),

    createService: (data: CreateServiceRequest): Promise<Service> =>
        request({
            url: "/service",
            method: "post",
            data,
        }),

    updateService: (data: UpdateServiceRequest): Promise<Service> =>
        request({
            url: `/api/v1/service/${data.id}`,
            method: "patch",
            data,
        }),

    deleteService: (id: number): Promise<void> =>
        request({
            url: `/api/v1/service/${id}`,
            method: "delete",
        }),
};
