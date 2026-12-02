import { API_BASE_URL } from "@/constants/env";
import axios from "axios";
import { SESSION_ENDED_EVENT, sessionEndedBy } from "@/lib/sessionExpiry";

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

// attach interceptor to api, not axios
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// A 401 for this browser's current session → one "session ended" event (the dashboard shell signs
// in again). The error is still rejected exactly as before, so every caller behaves the same.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        try {
            if (sessionEndedBy(error?.response?.status, error?.config?.headers?.Authorization, localStorage.getItem("token"))) {
                window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
            }
        } catch {
            /* storage / window unavailable: nothing to do */
        }
        return Promise.reject(error);
    }
);

export default api;
