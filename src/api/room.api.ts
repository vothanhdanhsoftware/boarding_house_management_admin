import type { CreateRoomRequest, Room, RoomStatus, RoomSummary, UpdateRoomRequest } from "../types/room";
import { request } from "../utils/request";

export const roomApi = {
    getRooms: (params?: Record<string, unknown>) => request.get("/room", { params }),

    getRoomSummary: (): Promise<RoomSummary> => request.get("/room/summary"),

    getRoomById: (id: number): Promise<Room> => request.get(`/room/${id}`),

    createRoom: (data: CreateRoomRequest) => request.post("/room", data),

    updateRoom: (id: number, data: UpdateRoomRequest) => request.patch(`/room/${id}`, data),

    deleteRoom: (id: number) => request.delete(`/room/${id}`),

    updateRoomStatus: (id: number, status: RoomStatus) => request.patch(`/room/${id}/status`, { status }),

    uploadRoomImages: (id: number, files: File[]) => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append("images", file);
        });
        return request.post(`/room/${id}/images`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
    },
}