import React from "react";
import { ArrowLeft, Info, Phone, Video } from "lucide-react";
import { ConversationType, type Conversation } from "../../../types/chat";
import { ChatAvatar } from "./ChatAvatar";
import { useAuthStore } from "../../../stores/auth.store";

interface ChatHeaderProps {
  conversation: Conversation;
  currentUserId?: number;
  onBack: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  onBack,
}) => {
  const user = useAuthStore((s) => s.user);

  // 1. Hàm helper xử lý lấy tên hiển thị chuẩn cho từng loại cuộc hội thoại
  const getConversationName = (conversation: Conversation) => {
    if (conversation.type === ConversationType.GROUP) {
      return conversation.name || "Nhóm";
    }

    const otherMember = conversation.conversationMembers?.find(
      (m) => m.userId !== user?.id,
    );
    return otherMember?.user?.username || "Người dùng hệ thống";
  };
  return (
    <header className="h-16 border-b border-gray-200 bg-white px-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft size={24} />
        </button>

        <ChatAvatar conversation={conversation} size="md" />

        <div>
          <h3 className="font-semibold text-base p-0 m-0">
            {getConversationName(conversation)}
          </h3>
          <p className="text-[13px] text-gray-500 m-0 p-0">
            {conversation.type === "GROUP"
              ? `${conversation.conversationMembers?.length || 0} thành viên`
              : "Đang hoạt động"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Phone size={20} strokeWidth={2} />
        </button>
        <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Video size={20} strokeWidth={2} />
        </button>
        <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Info size={20} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
};
