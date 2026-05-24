import React from "react";
import { ArrowLeft, Info, Phone, Video } from "lucide-react";
import { type Conversation } from "../../../types/chat";
import { ChatAvatar } from "./ChatAvatar";

interface ChatHeaderProps {
  conversation: Conversation;
  currentUserId: number;
  onBack: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  currentUserId,
  onBack,
}) => {
  const getConversationName = () => {
    if (conversation.type === "GROUP") {
      return conversation.name || "Trò chuyện nhóm";
    }

    // Nếu là chat 1-1 (INDIVIDUAL), tìm thành viên khác với mình
    const otherMember = conversation.conversationMembers?.find(
      (member) => Number(member.userId) !== Number(currentUserId),
    );

    // Trả về username của người kia, nếu không tìm thấy thì fallback về name phòng
    return otherMember?.user?.username || conversation.name || "Người dùng";
  };

  const displayName = getConversationName();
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
          <h3 className="font-semibold text-base p-0 m-0">{displayName}</h3>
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
