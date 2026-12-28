import { request } from "../utils/request";
import type {
  BoardingHouse,
  UpdateBoardingHouseRequest,
} from "../types/boardingHouse";
import type {
  SystemSettings,
  UpdateSystemSettingsRequest,
} from "../types/setting";

export const boardingHouseApi = {
  // Backend trả về rỗng nếu chưa có nhà trọ nào được khởi tạo
  getInfo: async (): Promise<BoardingHouse | null> => {
    const res = (await request.get("/boarding-house")) as unknown;
    return res ? (res as BoardingHouse) : null;
  },

  update: (data: UpdateBoardingHouseRequest): Promise<BoardingHouse> =>
    request.patch("/boarding-house", data),

  getSettings: (): Promise<SystemSettings> => request.get("/boarding-house/settings"),

  updateSettings: (data: UpdateSystemSettingsRequest): Promise<SystemSettings> =>
    request.put("/boarding-house/settings", data),
};
