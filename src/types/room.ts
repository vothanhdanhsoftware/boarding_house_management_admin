export const RoomStatus = {
    AVAILABLE: "AVAILABLE",
    OCCUPIED: "OCCUPIED",
    MAINTENANCE: "MAINTENANCE",
    INACTIVE: "INACTIVE",
} as const;

export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];

export interface Room {
    id: number;
    name: string;
    block: string;
    roomNumber: number;
    floor: number;
    area: number;
    capacity: number;
    price: number;
    deposit: number;
    status: RoomStatus;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateRoomRequest {
    boardingHouseId: number;
    block: string;
    roomNumber: number;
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
    block?: string;
    roomNumber?: number;
    floor?: number;
    area?: number;
    capacity?: number;
    price?: number;
    deposit?: number;
    status?: RoomStatus;
    description?: string;
}