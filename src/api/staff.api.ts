import { request } from "../utils/request"

export const staffApi = {
    getProfile: () => {
        request({
            url: "/users/profile",
            method: "post"
        })
    }

}