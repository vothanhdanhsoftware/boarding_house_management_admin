import React from "react";
import { Edit, Search, ChevronDown } from "lucide-react";
import { ConversationType, type Conversation } from "../../../types/chat";
import { ChatAvatar } from "./ChatAvatar";
import { formatRelativeTimeShort } from "../../../utils/dataFormat";
import { useAuthStore } from "../../../stores/auth.store";
import { usePresenceStore } from "../../../stores/presence.store";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: number | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectConversation: (id: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  searchQuery,
  onSearchChange,
  onSelectConversation,
}) => {
  const user = useAuthStore((s) => s.user);
  const onlineUsers = usePresenceStore((s) => s.onlineUsers);
  const displayName = user?.username;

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

  const filtered = conversations.filter((c) => {
    const targetName = getConversationName(c).toLowerCase();
    return targetName.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full border-r border-gray-200 bg-white">
      <div className="px-4 pt-5 pb-2">
        <div className="flex items-center justify-between mb-4">
          <button className="flex items-center gap-1">
            <span className="font-bold text-xl">{displayName}</span>
            <ChevronDown size={16} />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <Edit size={20} strokeWidth={1.8} />
          </button>
        </div>

        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Tìm kiếm người thuê / nhóm..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-gray-100 rounded-xl pl-9 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="px-4 py-2 font-semibold">Tin nhắn</div>

      <div className="flex-1 overflow-y-auto">
        {filtered.map((conv) => {
          // Tìm member đối phương để check trạng thái hoạt động từng dòng
          const otherMember = conv.conversationMembers?.find((m) => m.userId !== user?.id);
          const isOnline = conv.type === ConversationType.INDIVIDUAL && otherMember
            ? onlineUsers[otherMember.userId] === "ONLINE"
            : false;
          return (
            <div
              key={conv.id}
              onClick={() => onSelectConversation(conv.id)}
              className={`flex gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${activeConversationId === conv.id ? "bg-gray-100" : ""
                }`}
            >
              <div className="relative flex-shrink-0">
                <ChatAvatar conversation={conv} size="md" />
                {isOnline && (
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-green-500" />
                )}
              </div>           
                 
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <p className="font-semibold text-[15px] text-gray-900 truncate leading-tight m-0 p-0">
                  {getConversationName(conv)}
                </p>
                <div className="flex items-center text-[14px] text-gray-500 mt-0.5">
                  <p className="truncate m-0 p-0 text-sm font-normal">
                    {conv.lastMessagePreview || "Chưa có tin nhắn"}
                  </p>
                  {conv.lastMessageAt && (
                    <span className="flex-shrink-0">
                      <span className="mx-1.5 text-gray-300 font-bold">·</span>
                      {formatRelativeTimeShort(new Date(conv.lastMessageAt))}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
