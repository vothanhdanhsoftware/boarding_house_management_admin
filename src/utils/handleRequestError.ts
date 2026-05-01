import type { FormInstance } from "antd";
import { message } from "antd";
import axios from "axios";

export interface BackendError {
    property: string;
    message: string | string[];
}

export const handleRequestError = (
    error: unknown,
    form?: FormInstance,
) => {
    if (!axios.isAxiosError(error)) {
        message.error("Đã có lỗi xảy ra, vui lòng thử lại");
        return;
    }

    const errResponse = error.response?.data;
    const status = error.response?.status;

    // 1. Xử lý lỗi Validation (400)
    if (status === 400 && Array.isArray(errResponse?.message) && form) {
        const fieldErrors = errResponse.message.map((err: BackendError) => ({
            name: err.property,
            errors: Array.isArray(err.message) ? err.message : [err.message],
        }));
        form.setFields(fieldErrors);
        return;
    }

    // 2. Xử lý lỗi Business logic hoặc Token (401, 403, 409...)
    const errorMsg = errResponse?.message || "Đã có lỗi xảy ra, vui lòng thử lại";
    message.error(errorMsg);
};