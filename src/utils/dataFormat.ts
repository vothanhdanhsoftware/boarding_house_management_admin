// Hàm format hiển thị dd/mm/yyyy hh:mm:ss
export const formatDateTime = (date?: string | Date) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleString("vi-VN");
};

// Hàm format hiển thị dd/mm/yyyy
export const formatDate = (date?: string | Date) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleDateString("vi-VN");
};

// Hàm format hiển thị hh:mm:ss
export const formatTime = (date?: string | Date) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleTimeString("vi-VN");
};

// Hàm format hiển thị thời gian tin nhắn
export const formatShortTime = (date?: string | Date) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Hàm validate số điện thoại
export const formatPhone = (phone: string) => {
  const regex = /^[0-9]{10}$/;
  return regex.test(phone);
};

// Hàm hiển thị thời gian tương đối ngắn gọn (kiểu Instagram: 1m, 2h, 1d, 1w)
export const formatRelativeTimeShort = (date?: string | Date) => {
  if (!date) return "";
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return "1m";

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d`;

  const diffInWeeks = Math.floor(diffInDays / 7);
  return `${diffInWeeks}w`;
};

export const formatTimeSendNotification = (dateStr: string) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString("vi-VN");
};
