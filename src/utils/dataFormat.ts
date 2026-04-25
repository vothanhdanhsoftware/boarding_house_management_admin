// Hàm format hiển thị dd/mm/yyyy hh:mm:ss
export const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString("vi-VN");
};

// Hàm format hiển thị dd/mm/yyyy
export const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("vi-VN");
};

// Hàm format hiển thị hh:mm:ss
export const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString("vi-VN");
};

// Hàm format hiển thị tiền tệ
export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

// Hàm validate số điện thoại
export const formatPhone = (phone: string) => {
    const regex = /^[0-9]{10}$/;
    return regex.test(phone);
};