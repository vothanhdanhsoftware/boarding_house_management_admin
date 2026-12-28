import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DEFAULT_PRIMARY_COLOR = "#4f7cff";
export const DEFAULT_BORDER_RADIUS = 6;

interface AppearanceState {
  primaryColor: string;
  compact: boolean;
  borderRadius: number;

  setPrimaryColor: (color: string) => void;
  setCompact: (compact: boolean) => void;
  setBorderRadius: (radius: number) => void;
  reset: () => void;
}

// Tùy chọn hiển thị được lưu cục bộ trên từng trình duyệt
export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({
      primaryColor: DEFAULT_PRIMARY_COLOR,
      compact: false,
      borderRadius: DEFAULT_BORDER_RADIUS,

      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setCompact: (compact) => set({ compact }),
      setBorderRadius: (borderRadius) => set({ borderRadius }),
      reset: () =>
        set({
          primaryColor: DEFAULT_PRIMARY_COLOR,
          compact: false,
          borderRadius: DEFAULT_BORDER_RADIUS,
        }),
    }),
    { name: "appearance-storage" },
  ),
);
