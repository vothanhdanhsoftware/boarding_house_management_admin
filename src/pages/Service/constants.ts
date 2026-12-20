import { ServiceType, ServiceUnit } from "../../types/service";

export const SERVICE_TYPE_CONFIG: Record<
  ServiceType,
  { label: string; color: string }
> = {
  [ServiceType.ELECTRICITY]: { label: "Điện", color: "orange" },
  [ServiceType.WATER]: { label: "Nước", color: "cyan" },
  [ServiceType.INTERNET]: { label: "Internet / Wi-Fi", color: "purple" },
  [ServiceType.PARKING]: { label: "Gửi xe", color: "gold" },
  [ServiceType.CLEANING]: { label: "Vệ sinh", color: "green" },
  [ServiceType.OTHER]: { label: "Khác", color: "blue" },
};

export const SERVICE_TYPE_OPTIONS = Object.values(ServiceType).map((type) => ({
  value: type,
  label: SERVICE_TYPE_CONFIG[type].label,
}));

export const SERVICE_UNIT_CONFIG: Record<ServiceUnit, { label: string }> = {
  [ServiceUnit.KWH]: { label: "kWh" },
  [ServiceUnit.M3]: { label: "m³" },
  [ServiceUnit.MONTH]: { label: "Tháng" },
  [ServiceUnit.PERSON]: { label: "Người" },
  [ServiceUnit.VEHICLE]: { label: "Xe" },
  [ServiceUnit.TIME]: { label: "Lần" },
};

export const SERVICE_UNIT_OPTIONS = Object.values(ServiceUnit).map((unit) => ({
  value: unit,
  label: SERVICE_UNIT_CONFIG[unit].label,
}));

export const SERVICE_TYPE_UNIT_MAP: Record<ServiceType, ServiceUnit[]> = {
  [ServiceType.ELECTRICITY]: [ServiceUnit.KWH],
  [ServiceType.WATER]: [ServiceUnit.M3],
  [ServiceType.INTERNET]: [ServiceUnit.MONTH],
  [ServiceType.PARKING]: [ServiceUnit.MONTH, ServiceUnit.VEHICLE],
  [ServiceType.CLEANING]: [ServiceUnit.MONTH],
  [ServiceType.OTHER]: Object.values(ServiceUnit),
};

export const SERVICE_STATUS_OPTIONS = [
  { value: true, label: "Đang hoạt động" },
  { value: false, label: "Ngừng hoạt động" },
];
