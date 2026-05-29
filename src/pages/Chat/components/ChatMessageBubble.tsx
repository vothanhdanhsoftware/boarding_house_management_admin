import React from "react";
import { type ChatMessage, type Conversation } from "../../../types/chat";
import { formatShortTime } from "../../../utils/dataFormat";
import { Reply, Smile } from "lucide-react";
import { ChatAvatar } from "./ChatAvatar";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  onReply?: (message: ChatMessage) => void;
  onReact?: (message: ChatMessage, emoji: string) => void;
  showAvatar?: boolean;
  conversation?: Conversation | null;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  isOwn,
  onReply,
  onReact,
  showAvatar = true,
  conversation,
}) => {
  const hasReply = !!message.replyTo;

  return (
    <div
      className={`flex ${isOwn ? "justify-end" : "justify-start"} group mb-3 relative`}
      key={`msg-${message.id}`}
    >
      {/* Avatar */}
      {!isOwn && (
        <div className="flex-shrink-0 w-8 mr-2 flex justify-center items-end mb-1">
          {showAvatar ? (
            <ChatAvatar
              conversation={conversation}
              size="sm"
              isOnline={false}
            />
          ) : (
            // Ô trống giữ chỗ giúp các tin nhắn liên tiếp thẳng hàng tăm tắp
            <div className="w-8" />
          )}
        </div>
      )}

      <div
        className={`max-w-[75%] flex flex-col ${isOwn ? "items-end" : "items-start"}`}
      >
        {/* Reply Preview */}
        {hasReply && message.replyTo && (
          <div
            className={`mb-1.5 px-4 py-2 rounded-2xl border-l-4 text-sm max-w-full cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${isOwn
                ? "bg-blue-50 border-blue-500"
                : "bg-gray-100 dark:bg-gray-700 border-gray-400"
              }`}
            onClick={() => console.log("Reply to:", message.replyTo)}
          >
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
              <Reply size={14} />
              <span>Trả lời</span>
            </div>
            <div className="text-gray-600 dark:text-gray-300 line-clamp-2">
              <strong>
                {message.replyTo.sender?.username || "Người dùng"}:
              </strong>{" "}
              {message.replyTo.content || "Tin nhắn đa phương tiện"}
            </div>
          </div>
        )}

        {/* Message + Hover Actions */}
        <div className="relative flex items-end">
          <div
            className={`px-4 py-2.5 rounded-3xl text-[15px] leading-relaxed shadow-sm break-all ${isOwn
                ? "bg-blue-600 text-white rounded-br-md"
                : "bg-blue-600 text-white rounded-bl-md"
              }`}
          >
            {message.content}
          </div>

          {/* Hover Actions — absolute, không đẩy layout */}
          <div
            className={`
              absolute top-1/2 -translate-y-1/2
              opacity-0 group-hover:opacity-100 transition-opacity
              flex items-center gap-0.5
              bg-white dark:bg-gray-800
              border border-gray-100 dark:border-gray-700
              rounded-full p-1
              ${isOwn ? "right-[calc(100%+8px)]" : "left-[calc(100%+8px)]"}
            `}
          >
            <button
              onClick={() => onReact?.(message, "👍")}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <Smile size={18} className="text-gray-600 dark:text-gray-300" />
            </button>
            <button
              onClick={() => onReply?.(message)}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <Reply size={18} className="text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>

        {/* Thời gian chỉ hiện khi hover */}
        <span className="text-[11px] text-gray-400 mt-1 mx-2 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          {formatShortTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
};
