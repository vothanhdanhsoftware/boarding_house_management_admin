import React from "react";
import { Smile, Mic, Image as ImageIcon, Send } from "lucide-react";

interface ChatInputProps {
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isLoading?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  input,
  onInputChange,
  onSend,
  isLoading = false,
}) => {
  // Thay vì gọi onSend trực tiếp, ta quản lý qua onSubmit của Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Chặn trình duyệt reload trang mặc định

    // Nếu đang tải (đang gửi API) hoặc nội dung trống thì tuyệt đối không chạy tiếp
    if (isLoading || !input.trim()) return;

    onSend();
  };
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Chặn xuống dòng mặc định trong ô input
      if (isLoading || !input.trim()) return;
      onSend();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-gray-200 p-4 bg-white"
    >
      <div className="flex items-center gap-2">
        <button className="p-2 hover:bg-gray-100 rounded-full transition">
          <Smile size={24} strokeWidth={1.8} />
        </button>

        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập tin nhắn..."
            className="w-full bg-gray-100 rounded-3xl px-5 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={isLoading}
          />
        </div>

        {input.trim() ? (
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 text-white p-3 rounded-3xl hover:bg-blue-700 transition disabled:opacity-70"
          >
            <Send size={22} />
          </button>
        ) : (
          <>
            <button className="p-2 hover:bg-gray-100 rounded-full transition">
              <Mic size={24} strokeWidth={1.8} />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition">
              <ImageIcon size={24} strokeWidth={1.8} />
            </button>
          </>
        )}
      </div>
    </form>
  );
};
