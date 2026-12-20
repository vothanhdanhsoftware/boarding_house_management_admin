export const ServiceType = {
    ELECTRICITY: "ELECTRICITY",
    WATER: "WATER",
    INTERNET: "INTERNET",
    PARKING: "PARKING",
    CLEANING: "CLEANING",
    OTHER: "OTHER",
} as const;

export type ServiceType = (typeof ServiceType)[keyof typeof ServiceType];

export const ServiceUnit = {
    KWH: "KWH",
    M3: "M3",
    MONTH: "MONTH",
    PERSON: "PERSON",
    VEHICLE: "VEHICLE",
    TIME: "TIME",
} as const;

export type ServiceUnit = (typeof ServiceUnit)[keyof typeof ServiceUnit];

export const ServiceStatus = {
    ACTIVE: "ACTIVE",
    INACTIVE: "INACTIVE",
} as const;

export type ServiceStatus = (typeof ServiceStatus)[keyof typeof ServiceStatus];

export interface Service {
    id: number;
    name: string;
    type: ServiceType;
    unit: ServiceUnit;
    unitPrice: number;
    description?: string;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateServiceRequest {
    name: string;
    type: ServiceType;
    unit: ServiceUnit;
    unitPrice: number;
    description?: string;
}

export interface UpdateServiceRequest {
    name?: string;
    type?: ServiceType;
    unit?: ServiceUnit;
    unitPrice?: number;
    description?: string;
}

export interface ServiceQueryRequest {
    search?: string;
    type?: ServiceType;
    unit?: ServiceUnit;
    isActive?: boolean;
    page?: number;
    limit?: number;
}

export interface ServiceSummary {
    total: number;
    active: number;
    inactive: number;
    activeRate: number;
}
