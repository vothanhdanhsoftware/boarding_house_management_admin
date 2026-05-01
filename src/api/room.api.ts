import type { CreateRoomRequest, UpdateRoomRequest } from "../types/room";
import { request } from "../utils/request";

export const roomApi = {
    getRooms: () => request.get("/room"),

    getRoomById: (id: number) => request.get(`/room/${id}`),

    createRoom: (data: CreateRoomRequest) => request.post("/room", data),

    updateRoom: (id: number, data: UpdateRoomRequest) => request.patch(`/room/${id}`, data),

    deleteRoom: (id: number) => request.delete(`/room/${id}`),
}