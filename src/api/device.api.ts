import { request } from "../utils/request";
import type {
  RegisterDeviceRequest,
  RegisterDeviceResponse,
} from "../types/device";

export const deviceApi = {
  registerDevice: (
    data: RegisterDeviceRequest,
  ): Promise<RegisterDeviceResponse> => request.post("/device/register", data),

  unregister: (token: string) =>
    request.post("/device/unregister", {
      token,
    }),
};
