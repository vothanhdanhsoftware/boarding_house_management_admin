import { request } from "../utils/request";

export const uploadApi = {
  uploadSingle: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request.post<{ url: string; filename: string }>("/upload/single", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }) as unknown as Promise<{ url: string; filename: string }>;
  },
  uploadMultiple: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    return request.post<{ url: string; filename: string }[]>("/upload/multiple", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }) as unknown as Promise<{ url: string; filename: string }[]>;
  },
};
