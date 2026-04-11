import { message } from "antd";
import axios from "axios";
import { getToken } from "./auth";

message.config({
    duration: 1.5,
});

// create an axios instance
const service = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000, // request timeout
});

// request interceptor
service.interceptors.request.use(
    (config) => {
        // TODO: Add token to request
        const token = getToken();
        if (token && config.headers) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.log(error);
        return Promise.reject(error);
    }
);

// response interceptor
service.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const status = error.response ? error.response.status : false;
        let msg = '';
        if (status) {
            msg = error.response.data.message;
        } else {
            msg = error.message;
        }
        message.error(msg);

        return Promise.reject(error);
    }
);

export { service as request };