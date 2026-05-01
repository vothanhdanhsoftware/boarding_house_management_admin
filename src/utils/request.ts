import { message } from "antd";
import axios from "axios";
import { useAuthStore } from "../stores/auth.store";

message.config({
    duration: 1.5,
});

// create an axios instance
const service = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000, // request timeout
    withCredentials: true,
});

// request interceptor
service.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().access_token;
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
    async (error) => {
        const originalRequest = error.config;
        const status = error.response ? error.response.status : false;

        if (status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const { setAccessToken, logout } = useAuthStore.getState();
            try {
                const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, {}, { withCredentials: true });

                const newAccessToken = res.data?.access_token;

                if (!newAccessToken) {
                    throw new Error("No access token returned");
                }

                setAccessToken(newAccessToken);

                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                return service(originalRequest);
            } catch (error) {
                logout();
                return Promise.reject(error);
            }

        }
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