import React from "react";
import { ArrowLeft, Info } from "lucide-react";
import { ConversationType, type Conversation } from "../../../types/chat";
import { ChatAvatar } from "./ChatAvatar";
import { useAuthStore } from "../../../stores/auth.store";
import { usePresenceStore } from "../../../stores/presence.store";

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
  const onlineUsers = usePresenceStore((s) => s.onlineUsers); // Lấy danh sách online

  // Hàm helper lấy thông tin đối phương (chat 1-1)
  const getOtherMember = (conversation: Conversation) => {
    return conversation.conversationMembers?.find((m) => m.userId !== user?.id);
  };

  // 1. Hàm helper xử lý lấy tên hiển thị chuẩn cho từng loại cuộc hội thoại
  const getConversationName = (conversation: Conversation) => {
    if (conversation.type === ConversationType.GROUP) {
      return conversation.name || "Nhóm";
    }

    const otherMember = getOtherMember(conversation);
    return otherMember?.user?.username || "Người dùng hệ thống";
  };

  // 🟢 3. Kiểm tra đối phương có online hay không
  const otherMember = getOtherMember(conversation);
  const isOnline =
    conversation.type === ConversationType.INDIVIDUAL && otherMember
      ? onlineUsers[otherMember.userId] === "ONLINE"
      : false;

  return (
    <header className="h-16 border-b border-gray-200 bg-white px-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="relative flex-shrink-0">
          <ChatAvatar
            conversation={conversation}
            size="md"
            isOnline={isOnline}
          />
        </div>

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
        {/* <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Phone size={20} strokeWidth={2} />
        </button>
        <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Video size={20} strokeWidth={2} />
        </button> */}
        <button className="p-3 hover:bg-gray-100 rounded-full transition">
          <Info size={20} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
};
