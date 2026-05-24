import React from "react";
import { Users } from "lucide-react";
import { ConversationType, type Conversation } from "../../../types/chat";
import { useAuthStore } from "../../../stores/auth.store";

interface ChatAvatarProps {
  conversation: Conversation;
  size?: "sm" | "md" | "lg";
}

export const ChatAvatar: React.FC<ChatAvatarProps> = ({
  conversation,
  size = "md",
}) => {
  const currentUser = useAuthStore((s) => s.user); // Lấy thông tin user hiện tại

  const dim =
    size === "sm"
      ? "w-7 h-7 text-xs"
      : size === "lg"
        ? "w-20 h-20 text-2xl"
        : "w-12 h-12 text-sm";

  // Lấy avatar hoặc tên
  let avatarUrl = conversation.avatarUrl;
  let displayTitle = conversation.name || "";

  if (conversation.type === ConversationType.INDIVIDUAL) {
    // Tìm thành viên không phải là mình
    const ortherMember = conversation.conversationMembers.find(
      (m) => m.userId !== currentUser?.id,
    );
    displayTitle = ortherMember?.user?.username || "User";
    avatarUrl = ortherMember?.user?.avatarUrl || null;
  }

  // Lấy 2 chữ cái đầu tiên của tên làm đại diện
  const initial = displayTitle.substring(0, 2).toUpperCase();

  return (
    <div className="relative flex-shrink-0">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={displayTitle}
          className={`${dim} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${dim} rounded-full flex items-center justify-center text-white font-semibold`}
          style={{ backgroundColor: conversation.avatarColor || "#3B82F6" }}
        >
          {conversation.type === ConversationType.GROUP ? (
            <Users size={size === "lg" ? 28 : size === "sm" ? 14 : 20} />
          ) : (
            initial
          )}
        </div>
      )}

      {/* Đèn xanh báo online (chỉ hiển thị cho chat cá nhân) */}
      {conversation.type === ConversationType.INDIVIDUAL && (
        <div
          className={`absolute bottom-0 right-0 ${size === "sm" ? "w-2 h-2" : "w-3 h-3"} bg-green-500 rounded-full border-2 border-white`}
        />
      )}
    </div>
  );
};
