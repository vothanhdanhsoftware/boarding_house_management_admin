import { create } from "zustand";

interface PresenceState {
  // Bản đồ trạng thái lưu dưới dạng { [userId]: "ONLINE" | "OFFLINE" }
  onlineUsers: Record<number, "ONLINE" | "OFFLINE">;
  setOnline: (userId: number, status: "ONLINE" | "OFFLINE") => void;
  setAllOnlineUsers: (userIds: number[]) => void;
}

export const usePresenceStore = create<PresenceState>((set) => ({
  onlineUsers: {},
  setOnline: (userId, status) =>
    set((state) => ({
      onlineUsers: { ...state.onlineUsers, [userId]: status },
    })),
  setAllOnlineUsers: (userIds) =>
    set(() => {
      const initialMap: Record<number, "ONLINE" | "OFFLINE"> = {};
      userIds.forEach((id) => {
        initialMap[id] = "ONLINE";
      });
      return { onlineUsers: initialMap };
    }),
}));