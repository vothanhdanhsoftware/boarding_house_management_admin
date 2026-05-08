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

// Hàm validate số điện thoại
export const formatPhone = (phone: string) => {
    const regex = /^[0-9]{10}$/;
    return regex.test(phone);
};