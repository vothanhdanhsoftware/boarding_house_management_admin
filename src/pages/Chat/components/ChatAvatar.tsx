import React from "react";
import { Users } from "lucide-react";
import { ConversationType, type Conversation } from "../../../types/chat";
import { useAuthStore } from "../../../stores/auth.store";

interface ChatAvatarProps {
  conversation?: Conversation | null; // Cho phép undefined/null
  size?: "sm" | "md" | "lg";
  isOnline?: boolean;
}

export const ChatAvatar: React.FC<ChatAvatarProps> = ({
  conversation,
  size = "md",
  isOnline = false,
}) => {
  const currentUser = useAuthStore((s) => s.user);

  const dim =
    size === "sm"
      ? "w-8 h-8 text-base" // Tăng kích thước avatar + chữ
      : size === "lg"
        ? "w-20 h-20 text-3xl"
        : "w-12 h-12 text-lg";

  // Bảo vệ nếu không có conversation
  if (!conversation) {
    return (
      <div
        className={`${dim} rounded-full bg-gray-400 flex items-center justify-center text-white font-semibold`}
      >
        ?
      </div>
    );
  }

  // Lấy avatar hoặc tên
  let avatarUrl: string | null = null;
  let displayTitle: string = "";

  if (conversation.type === ConversationType.INDIVIDUAL) {
    const otherMember = conversation.conversationMembers?.find(
      (m) => m.userId !== currentUser?.id,
    );

    if (otherMember?.user) {
      displayTitle = otherMember.user.username || "User";
      avatarUrl = otherMember.user.avatarUrl || null;
    }
  } else {
    // Group
    avatarUrl = conversation.avatarUrl || null;
    displayTitle = conversation.name || "Group";
  }

  if (avatarUrl?.trim() === "") {
    avatarUrl = null;
  }

  // Lấy 2 chữ cái đầu tiên
  const initial = displayTitle.trim().substring(0, 2).toUpperCase();

  return (
    <div className="relative flex-shrink-0" key={conversation.id}>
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

      {/* Online indicator */}
      {conversation.type === ConversationType.INDIVIDUAL && isOnline && (
        <div
          className={`absolute bottom-0 right-0 ${size === "sm" ? "w-2 h-2" : "w-3 h-3"} bg-green-500 rounded-full border-2 border-white`}
        />
      )}
    </div>
  );
};
