import React, { useEffect, useRef, useState } from "react";
import { Sidebar } from "./components/ChatSidebar";
import { ChatPanel } from "./components/ChatPanel";
import {
  useChatMessages,
  useChatSocket,
  useConversations,
} from "../../hooks/chats/useChatSocket";
import type { Conversation } from "../../types/chat";
import { handleRequestError } from "../../utils/handleRequestError";
import { getSocket } from "../../utils/socket";

export const ChatPage: React.FC = () => {
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null!);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const previousHeightRef = useRef(0);
  const isInitialLoadRef = useRef(true);

  const { data: conversations = [] } = useConversations({
    search: searchQuery,
    page: 1,
    limit: 20,
  });

  const {
    data: messagesData,
    isLoading: isLoadingMessages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useChatMessages(activeConversation?.id || null);

  // Mảng chứa tin nhắn
  const messages = messagesData
    ? [...messagesData.pages].reverse().flatMap((page) => page.data)
    : [];

  // Socket
  const { sendSocketMessage } = useChatSocket({
    conversationId: activeConversation?.id || null,
  });

  // Cuộn xuống đáy tin nhắn
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Xử lý khi mở conversation lần đầu
  useEffect(() => {
    if (!activeConversation?.id) return;

    isInitialLoadRef.current = true;
  }, [activeConversation?.id]);

  // Xử lý cuộn tin nhắn mới
  useEffect(() => {
    if (!messages.length) return;

    // Mở conversation lần đầu
    if (isInitialLoadRef.current) {
      scrollToBottom("auto");
      isInitialLoadRef.current = false;
      return;
    }

    // Chỉ scroll khi có tin nhắn mới realtime/send
    if (shouldAutoScrollRef.current) {
      scrollToBottom();
    }
  }, [messages.length]);

  // Xử lý cuộn tin nhắn cũ
  useEffect(() => {
    if (!isFetchingNextPage && previousHeightRef.current > 0) {
      const container = messagesContainerRef.current;

      if (!container) return;

      const newHeight = container.scrollHeight;

      container.scrollTop = newHeight - previousHeightRef.current;

      previousHeightRef.current = 0;
    }
  }, [isFetchingNextPage]);

  // Chọn cuộc trò chuyện
  const handleSelectConversation = (id: number) => {
    const conversation = conversations.find((c) => c.id === id);
    if (!conversation) return;

    setActiveConversation(conversation);

    const socket = getSocket();
    socket.emit("join_conversation", { conversationId: id });
  };

  // Gửi tin nhắn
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

  // Xử lý scroll chat
  const handleMessagesScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;

    // CHECK USER CÓ ĐANG Ở ĐÁY KHÔNG
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      100;

    shouldAutoScrollRef.current = isNearBottom;

    // LOAD OLDER MESSAGES
    if (container.scrollTop < 50 && hasNextPage && !isFetchingNextPage) {
      previousHeightRef.current = container.scrollHeight;

      await fetchNextPage();
    }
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
          onInputChange={setInputText}
          onSend={handleSend}
          messagesEndRef={messagesEndRef}
          onBack={handleBack}
          messagesContainerRef={messagesContainerRef}
          onMessagesScroll={handleMessagesScroll}
        />
      </div>
    </div>
  );
};
