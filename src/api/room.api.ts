import type { CreateRoomRequest, UpdateRoomRequest } from "../types/room";
import { request } from "../utils/request";

export const roomApi = {
    getRooms: () => request({
        url: "/room",
        method: "get",
    }),

    getRoomById: (id: number) => request({
        url: `/room/${id}`,
        method: "get",
    }),

    createRoom: (data: CreateRoomRequest) => request({
        url: "/room",
        method: "post",
        data,
    }),

    updateRoom: (id: number, data: UpdateRoomRequest) => request({
        url: `/room/${id}`,
        method: "put",
        data,
    }),

    deleteRoom: (id: number) => request({
        url: `/room/${id}`,
        method: "delete",
    }),
}