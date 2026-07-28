export interface RegisterDeviceRequest {
  token: string;
  platform: "WEB" | "ANDROID" | "IOS";
  deviceName?: string;
}

export interface RegisterDeviceResponse {
  id: number;
  token: string;
  platform: string;
  userId: number;
}
