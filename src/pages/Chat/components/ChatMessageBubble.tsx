import React from "react";
import { Heart } from "lucide-react";
import { type ChatMessage } from "../../../types/chat";
import { formatShortTime } from "../../../utils/dataFormat";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  isLiked: boolean;
  onToggleLike: (messageId: number) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  isOwn,
  isLiked,
  onToggleLike,
}) => {
  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} group mb-1`}>
      <div
        className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"} flex flex-col`}
      >
        <span className="text-[11px] text-gray-400 mb-1 mx-1 font-medium">
          {formatShortTime(message.createdAt)}
        </span>
        <div
          className={`px-4 py-2.5 rounded-2xl text-[15px] leading-relaxed ${
            isOwn
              ? "bg-blue-600 text-white rounded-br-md"
              : "bg-gray-100 text-gray-900 rounded-bl-md"
          }`}
        >
          {message.content}
        </div>

        <button
          onClick={() => onToggleLike(message.id)}
          className="mt-1 opacity-0 group-hover:opacity-100 transition-all"
        >
          <Heart
            size={16}
            className={isLiked ? "fill-red-500 text-red-500" : "text-gray-400"}
          />
        </button>
      </div>
    </div>
  );
};
