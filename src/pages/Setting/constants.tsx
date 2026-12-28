import type { ReactNode } from "react";
import {
  BankOutlined,
  BgColorsOutlined,
  FileProtectOutlined,
  HomeOutlined,
} from "@ant-design/icons";

export type SettingTabKey = "general" | "landlord" | "billing" | "appearance";

export interface SettingTabMeta {
  key: SettingTabKey;
  label: string;
  description: string;
  icon: ReactNode;
}

export const SETTING_TABS: SettingTabMeta[] = [
  {
    key: "general",
    label: "Nhà trọ",
    description: "Tên, địa chỉ, ảnh đại diện",
    icon: <HomeOutlined />,
  },
  {
    key: "landlord",
    label: "Chủ trọ & hợp đồng",
    description: "Bên cho thuê in trên hợp đồng",
    icon: <FileProtectOutlined />,
  },
  {
    key: "billing",
    label: "Hóa đơn & thanh toán",
    description: "Hạn thanh toán, tài khoản nhận tiền",
    icon: <BankOutlined />,
  },
  {
    key: "appearance",
    label: "Giao diện",
    description: "Màu chủ đạo, bo góc, mật độ",
    icon: <BgColorsOutlined />,
  },
];

export const DEFAULT_SETTING_TAB: SettingTabKey = "general";

export const isSettingTabKey = (value: string | null): value is SettingTabKey =>
  SETTING_TABS.some((tab) => tab.key === value);

// Mã ngân hàng theo chuẩn VietQR/SePay
export const BANK_OPTIONS = [
  { value: "VCB", label: "VCB – Vietcombank" },
  { value: "TCB", label: "TCB – Techcombank" },
  { value: "MB", label: "MB – MB Bank" },
  { value: "ACB", label: "ACB – Á Châu" },
  { value: "BIDV", label: "BIDV" },
  { value: "CTG", label: "CTG – VietinBank" },
  { value: "VBA", label: "VBA – Agribank" },
  { value: "VPB", label: "VPB – VPBank" },
  { value: "TPB", label: "TPB – TPBank" },
  { value: "STB", label: "STB – Sacombank" },
  { value: "HDB", label: "HDB – HDBank" },
  { value: "VIB", label: "VIB" },
  { value: "SHB", label: "SHB" },
  { value: "OCB", label: "OCB" },
  { value: "MSB", label: "MSB" },
  { value: "SEAB", label: "SEAB – SeABank" },
  { value: "LPB", label: "LPB – LPBank" },
  { value: "EIB", label: "EIB – Eximbank" },
];

export const PRIMARY_COLOR_PRESETS = [
  { label: "Xanh dương", value: "#4f7cff" },
  { label: "Xanh ngọc", value: "#14b8a6" },
  { label: "Xanh lá", value: "#22a06b" },
  { label: "Cam", value: "#f97316" },
  { label: "Đỏ", value: "#ef4444" },
  { label: "Tím", value: "#8b5cf6" },
  { label: "Hồng", value: "#ec4899" },
  { label: "Xám than", value: "#334155" },
];
