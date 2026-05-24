import React, { useCallback, useEffect, useRef, useState } from "react";
import { Sidebar } from "./components/ChatSidebar";
import { ChatPanel } from "./components/ChatPanel";
import { useChatSocket } from "../../hooks/chats/useChatSocket";
import type { ChatMessage, Conversation } from "../../types/chat";
import { chatApi } from "../../api/chat.api";
import { handleRequestError } from "../../utils/handleRequestError";

export const ChatPage: React.FC = () => {
  // 1. Quản lý danh sách cuộc hội thoại lấy từ API
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Hàm tự động cuộn xuống đáy tin nhắn
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 2. FETCH danh sách cuộc hội thoại ban đầu khi vào trang
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await chatApi.getConversations();
        setConversations(data);
      } catch (error) {
        handleRequestError(error);
      }
    };
    fetchConversations();
  }, []);

  const handleNewMessageReceived = useCallback((newMessage: ChatMessage) => {
    setMessages((prev) => {
      // Chặn trùng lặp tin nhắn
      if (prev.some((msg) => msg.id === newMessage.id)) return prev;
      // Thêm tin nhắn mới vào cuối danh sách hiển thị
      return [...prev, newMessage];
    });
  }, []);

  // 3. KÍCH HOẠT HOOK SOCKET
  const { sendSocketMessage } = useChatSocket({
    conversationId: activeConversation?.id || null,
    onNewMessageReceived: handleNewMessageReceived,
  });

  // 4. Xử lý khi người dùng nhấn chọn 1 cuộc trò chuyện từ Sidebar
  const handleSelectConversation = async (id: number) => {
    const conversation = conversations.find((c) => c.id === id);
    if (!conversation) return;

    setActiveConversation(conversation);
    setIsLoadingMessages(true);

    try {
      const response = await chatApi.getMessages({ conversationId: id });
      setMessages(response.data);
    } catch (error) {
      handleRequestError(error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // 5. Xử lý khi nhấn nút gửi tin nhắn
  const handleSend = async () => {
    if (isSending || !inputText.trim() || !activeConversation) return;
    const textToSend = inputText.trim();

    // KHÓA gửi và xóa ô chữ ngay lập tức
    setIsSending(true);
    setInputText("");

    try {
      // Gửi tin nhắn qua Socket thay vì REST API để kích hoạt sự kiện real-time
      sendSocketMessage(textToSend);
    } catch (error) {
      setInputText(textToSend);
      handleRequestError(error);
    } finally {
      setIsSending(false);
    }
  };

  const handleBack = () => {
    setActiveConversation(null);
  };

  return (
    <div
      className="flex bg-white text-black overflow-hidden w-full h-full"
      style={{
        fontFamily:
          "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* SIDEBAR */}
      <div
        className={[
          "md:w-[300px] lg:w-[360px] md:flex-shrink-0",
          activeConversation !== null ? "hidden md:flex" : "flex",
          "w-full flex-col",
        ].join(" ")}
      >
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversation?.id || null}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectConversation={handleSelectConversation}
        />
      </div>

      {/* CHAT PANEL */}
      <div
        className={[
          "flex-1 min-w-0 flex-col",
          activeConversation === null ? "hidden md:flex" : "flex",
        ].join(" ")}
      >
        <ChatPanel
          conversation={activeConversation || undefined}
          messages={messages}
          input={inputText}
          isLoading={isLoadingMessages}
          likedMessages={new Set()} // Để trống hoặc truyền state like nếu có xử lý rộng hơn
          onInputChange={setInputText}
          onSend={handleSend}
          onToggleLike={(id) => console.log("Like:", id)}
          messagesEndRef={messagesEndRef}
          onBack={handleBack}
        />
      </div>
    </div>
  );
};
