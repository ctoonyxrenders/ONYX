import type { ApiResponse } from "@/types/api";
import toast from "react-hot-toast";


type ApiCall<T> = () => Promise<ApiResponse<T>>;

interface ApiWrapperOptions {
    showToast?: boolean;
}

export const NETWORK_ERROR_MESSAGE = "Unable to reach the server. Please check your connection and try again.";
export const UNEXPECTED_ERROR_MESSAGE = "Unexpected error";

// A user-facing message for a failed request. Never throws, whatever was thrown:
// - the server answered with { message } → that message;
// - the server answered with a short plain-text body → that text (HTML error pages are ignored);
// - no answer at all (offline, server down, CORS, timeout) → a connection message;
// - anything else → a generic message.
export function apiErrorMessage(error: unknown): string {
    const e = (error && typeof error === "object" ? error : {}) as {
        isAxiosError?: boolean;
        response?: { data?: unknown };
        request?: unknown;
    };
    const data = e.response?.data;
    if (data && typeof data === "object") {
        const message = (data as { message?: unknown }).message;
        if (typeof message === "string" && message.trim()) return message;
    }
    if (typeof data === "string") {
        const text = data.trim();
        if (text && text.length <= 200 && !/[<>\n]/.test(text)) return text;
    }
    if (e.isAxiosError && !e.response) return NETWORK_ERROR_MESSAGE;
    return UNEXPECTED_ERROR_MESSAGE;
}

export async function apiWrapper<T>(
    apiCall: ApiCall<T>,
    options: ApiWrapperOptions = { showToast: false }
): Promise<ApiResponse<T>> {
    try {
        const response = await apiCall();
        const { success, message } = response;
        if (!success) {
            toast.error(message || "Something went wrong");
        }

        if (options.showToast && success) {
            toast.success(message || "Success");
        }

        return response;
    } catch (error: unknown) {
        const message = apiErrorMessage(error);
        if (options.showToast) {
            toast.error(message);
        }

        // The server's HTTP status when it answered (e.g. 404 for a deleted record); 500 when no
        // response arrived at all (network failure, timeout).
        const status = (error as { response?: { status?: unknown } } | null)?.response?.status;
        return {
            success: false,
            statusCode: typeof status === "number" && status >= 400 ? status : 500,
            message,
            data: null,
            meta: null,
        };
    }
}
