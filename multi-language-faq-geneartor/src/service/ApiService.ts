import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { getNewaccessToken } from "../utils/helperFnc";
import { toast } from 'react-hot-toast';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true
});

const publicRoutes = ['/login', '/signup', '/verifyCode'];

API.interceptors.request.use(
    async (request: InternalAxiosRequestConfig) => {
        const accessToken = localStorage.getItem("accessToken");

        if (accessToken) {

            if (!(request.headers instanceof AxiosHeaders)) {
                request.headers = new AxiosHeaders(request.headers)
            }
            request.headers.set("Authorization", `Bearer ${accessToken}`);
        }
        localStorage.setItem('request', 'successfully returned');
        return request;
    },
    (error) => Promise.reject(error)

);

API.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;
        const currentPath = window.location.pathname;
        const isPublicRoute = publicRoutes.some(route => currentPath.startsWith(route));
        
        if (error.response?.status === 401 && !originalRequest._retry && !isPublicRoute) {
            toast.error('Session expired. Please log in again.');
        } else if (error.response?.status === 498) {
            toast.error('Your session has expired. Please log in again.');
        } else if (error.response?.data?.message) {
            toast.error(error.response.data.message);
        } else {
            toast.error('Something went wrong. Please try again later.');
        }
        if (error.response && error.response.status === 401 && !originalRequest._retry && !isPublicRoute) {
            originalRequest._retry = true;
            // const pathname = window.location.pathname.split('/')[1];

            // if (publicRoutes.includes(pathname)) {
            //     return Promise.reject(error);
            // }

            try {
                const newAccessToken = await getNewaccessToken();
                if (newAccessToken) {
                    localStorage.setItem("accessToken", newAccessToken);
                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                    return API(originalRequest);
                } else {
                    localStorage.removeItem("accessToken");
                    window.location.href = "/login";
                }
            } catch (refreshError) {
                localStorage.removeItem("accessToken");
                window.location.href = "/login";
            }
        }

        if (error.response && error.response.status === 498) {
            console.log("498 status: Refresh token invalid or expired. Logging out...");
            localStorage.removeItem("accessToken");
            window.location.href = "/login";
            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);

export default API;
