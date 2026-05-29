import React from "react";
import { type ChatMessage, type Conversation } from "../../../types/chat";
import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { useAuthStore } from "../../../stores/auth.store";

interface ChatPanelProps {
  currentUserId?: number;
  conversation: Conversation | undefined;
  messages: ChatMessage[];
  input: string;
  isLoading: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  onBack: () => void;
  messagesContainerRef: React.RefObject<HTMLDivElement>;
  onMessagesScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  currentUserId,
  conversation,
  messages,
  input,
  isLoading,
  onInputChange,
  onSend,
  messagesEndRef,
  onBack,
  messagesContainerRef,
  onMessagesScroll,
}) => {
  // 2. Lấy ID động của user đang đăng nhập (Ưu tiên prop truyền vào, nếu không có thì lấy từ store)
  const authUser = useAuthStore((s) => s.user);
  const activeUserId = currentUserId || authUser?.id;

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400">
        <div className="text-6xl mb-4">💬</div>
        <p className="font-medium text-lg text-gray-600">
          Chọn một cuộc trò chuyện
        </p>
        <p className="text-sm mt-1">Để bắt đầu quản lý nhà trọ qua chat</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-white">
      <ChatHeader
        currentUserId={activeUserId}
        conversation={conversation}
        onBack={onBack}
      />

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto px-2 py-2 bg-gray-50 flex flex-col gap-1 pb-0"
        ref={messagesContainerRef}
        onScroll={onMessagesScroll}
      >
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện.
          </div>
        ) : (
          messages.map((msg, index) => {
            const isOwn = msg.senderId === activeUserId;

            // Kiểm tra tin nhắn trước đó xem có cùng một người gửi không
            const prevMsg = messages[index - 1];
            const isSameSenderAsPrev =
              prevMsg && prevMsg.senderId === msg.senderId;

            const nextMsg = messages[index + 1];
            const isSameSenderAsNext =
              nextMsg && nextMsg.senderId === msg.senderId;
            const showAvatar = !isSameSenderAsNext;

            return (
              <div
                key={msg.id}
                className={
                  isSameSenderAsPrev ? "mt-0" : isOwn ? "mt-2" : "mt-4"
                }
              >
                <ChatMessageBubble
                  message={msg}
                  isOwn={isOwn}
                  conversation={conversation}
                  showAvatar={showAvatar}
                />
              </div>
            );
          })
        )}
        {isLoading && (
          <div className="flex items-center gap-2 pl-4">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300" />
          </div>
        )}
        <div ref={messagesEndRef} className="h-6" />
      </div>

      <ChatInput
        input={input}
        onInputChange={onInputChange}
        onSend={onSend}
        isLoading={isLoading}
      />
    </div>
  );
};
