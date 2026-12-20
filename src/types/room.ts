import type { User } from "./user";

export const RoomStatus = {
    AVAILABLE: "AVAILABLE",
    OCCUPIED: "OCCUPIED",
    MAINTENANCE: "MAINTENANCE",
    INACTIVE: "INACTIVE",
} as const;

export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];

export interface Room {
    id: number;
    boardingHouseId: number;
    roomCode: string;
    name: string;
    floor: number;
    area: number;
    capacity: number;
    price: number;
    deposit: number;
    status: RoomStatus;
    description?: string;
    createdAt?: Date;
    updatedAt?: Date;
    creator?: User;
    updater?: User;
    images?: RoomImage[];
}

export interface RoomImage {
    id: number;
    roomId: number;
    url: string;
    caption: string;
    sortOrder: number;
}

export interface CreateRoomRequest {
    boardingHouseId: number;
    roomCode: string;
    name: string;
    floor: number;
    area: number;
    capacity: number;
    price: number;
    deposit: number;
    status: RoomStatus;
    description?: string;
}

export interface UpdateRoomRequest {
    boardingHouseId: number;
    roomCode?: string;
    name?: string;
    floor?: number;
    area?: number;
    capacity?: number;
    price?: number;
    deposit?: number;
    status?: RoomStatus;
    description?: string;
}

export type RoomFormValues = {
    boardingHouseId: number;
    roomCode: string;
    name: string;
    floor: number;
    area: number;
    capacity: number;
    price: number;
    deposit: number;
    status: RoomStatus;
    description?: string;
}

export interface RoomSummary {
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
    inactive: number;
    occupancyRate: number;
}