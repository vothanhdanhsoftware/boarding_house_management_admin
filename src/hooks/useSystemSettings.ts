import { useQuery } from "@tanstack/react-query";
import { boardingHouseApi } from "../api/boardingHouse.api";

export const SYSTEM_SETTINGS_QUERY_KEY = ["boarding-house-settings"] as const;

export const useSystemSettings = (enabled = true) =>
  useQuery({
    queryKey: SYSTEM_SETTINGS_QUERY_KEY,
    queryFn: boardingHouseApi.getSettings,
    staleTime: 1000 * 60 * 5,
    enabled,
    retry: false,
  });

export interface LandlordInfo {
  name: string;
  idNumber: string;
  phone: string;
}

// Ưu tiên cấu hình trong Cài đặt, fallback về biến môi trường cũ
export const useLandlordInfo = (): LandlordInfo => {
  const { data } = useSystemSettings();
  return {
    name: data?.landlordName || import.meta.env.VITE_LANDLORD_NAME || "",
    idNumber: data?.landlordIdNumber || import.meta.env.VITE_LANDLORD_CCCD || "",
    phone: data?.landlordPhone || import.meta.env.VITE_LANDLORD_PHONE || "",
  };
};
