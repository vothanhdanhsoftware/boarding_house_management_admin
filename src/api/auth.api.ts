import { request } from "../utils/request"

export const authApi = {
    login: (data: any): Promise<any> =>
        request({
            url: "/auth/login",
            data,
            method: "post",
        }),

    logout: () =>
        request({
            url: "/auth/logout",
            method: "post",
        }),

}