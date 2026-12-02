// services/authService.ts
import axios from "axios";
import { ApiResponse } from "@/types/api";
import { apiWrapper } from "./wrapper-api";
import api from "./axios";

export interface LoginRequest {
    email: string;
    password: string;
    role: "admin" | "client";
    // Phase 7D: the admin's authenticator code (or a recovery code), sent on the second step only.
    code?: string;
}

export interface User {
    _id: string;
    name: string;
    email: string;
    password: string;
    role: "admin" | "client";
    profilePic: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

// Phase 7D: when the admin has two-step sign-in on, a right password alone gets
// `{ twoFactorRequired: true }` (no user, no token) and the form asks for the code.
export type LoginResult = { user: User, token: string, twoFactorRequired?: undefined } | { twoFactorRequired: true, user?: undefined, token?: undefined };

export async function loginApi(body: LoginRequest): Promise<ApiResponse<LoginResult>> {
    return apiWrapper<LoginResult>(
        async () => {
            const res = await api.post<ApiResponse<LoginResult>>("/auth/login", body);
            return res.data;
        },
        { showToast: false }
    );
}

// Public self-service sign-up ("Let's Talk"): the server creates a client account and signs it in
// (session cookie + token, exactly like login).
export type RegisterRequest = { name: string; email: string; password: string; confirmPassword: string; companyName?: string; phoneNo?: string; website?: string };
export async function registerSelfApi(body: RegisterRequest): Promise<ApiResponse<{ user: User, token: string }>> {
    return apiWrapper<{ user: User, token: string }>(
        async () => {
            const res = await api.post<ApiResponse<{ user: User, token: string }>>("/auth/register", body);
            return res.data;
        },
        { showToast: false }
    );
}

export async function getCurrentUser(): Promise<ApiResponse<User>> {
    return apiWrapper<User>(
        async () => {
            const res = await api.get<ApiResponse<User>>("/auth/user");
            return res.data
        },
        { showToast: false }
    )
}

export async function changeAccountPassword(body: { currentPassword: string; newPassword: string; confirmPassword: string }): Promise<ApiResponse<null>> {
    return apiWrapper<null>(
        async () => {
            const res = await api.post('/auth/change-password', body)
            return res.data
        },
        { showToast: true }
    )
}

export async function forgetPassword(body: { email: string }): Promise<ApiResponse<null>> {
    return apiWrapper<null>(
        async () => {
            const res = await api.post<ApiResponse<null>>("/auth/forget-password", body);
            return res.data;
        },
        { showToast: true }
    )
}

export async function resetPassword(body: { token: string; newPassword: string; confirmPassword: string }): Promise<ApiResponse<null>> {
    return apiWrapper<null>(
        async () => {
            const res = await api.post<ApiResponse<null>>("/auth/reset-password", body);
            return res.data;
        },
        { showToast: true }
    );
}

// Messages the backend's login check sends when this session is already invalid
// (e.g. revoked by a password change on another device).
const SESSION_ALREADY_INVALID = ["Invalid token", "User not found", "First login then access this"];

// `pushEndpoint`: this browser's push address, so the server stops this device's notifications
// even if removing it from the browser didn't finish (other devices are untouched).
export async function logoutUser(pushEndpoint?: string | null): Promise<ApiResponse<null>> {
    const res = await apiWrapper<null>(
        async () => {
            const res = await api.post<ApiResponse<null>>("/auth/logout", pushEndpoint ? { pushEndpoint } : undefined);
            return res.data;
        },
        { showToast: false }
    );
    // The server no longer accepts this session, so there is nothing left to revoke:
    // let the caller clear the local login state. Other failures still report failure.
    if (!res.success && SESSION_ALREADY_INVALID.includes(res.message)) {
        return { ...res, success: true };
    }
    return res;
}

export async function getInviteEmail(token: string): Promise<ApiResponse<{ email: string }>> {
    return apiWrapper<{ email: string }>(
        async () => {
            const res = await api.post<ApiResponse<{ email: string }>>("/auth/invite-email", { token: token });
            return res.data;
        },
        { showToast: true }
    )
}
// ---------- Phase 7D: admin two-step sign-in ----------
export interface TwoStepStatus { available: boolean; enabled: boolean; enabledAt: string | null; recoveryCodesLeft: number }
export interface TwoStepSetup { secret: string; otpauthUrl: string; issuer: string }

export async function getTwoStepStatus(): Promise<ApiResponse<TwoStepStatus>> {
    return apiWrapper<TwoStepStatus>(async () => (await api.get<ApiResponse<TwoStepStatus>>("/auth/2fa/status")).data, { showToast: false });
}
export async function startTwoStepSetup(password: string): Promise<ApiResponse<TwoStepSetup>> {
    return apiWrapper<TwoStepSetup>(async () => (await api.post<ApiResponse<TwoStepSetup>>("/auth/2fa/setup", { password })).data, { showToast: false });
}
export async function confirmTwoStep(code: string): Promise<ApiResponse<{ recoveryCodes: string[]; token: string }>> {
    return apiWrapper<{ recoveryCodes: string[]; token: string }>(async () => (await api.post<ApiResponse<{ recoveryCodes: string[]; token: string }>>("/auth/2fa/enable", { code })).data, { showToast: false });
}
export async function turnOffTwoStep(password: string, code: string): Promise<ApiResponse<null>> {
    return apiWrapper<null>(async () => (await api.post<ApiResponse<null>>("/auth/2fa/disable", { password, code })).data, { showToast: false });
}
export async function newRecoveryCodes(password: string, code: string): Promise<ApiResponse<{ recoveryCodes: string[] }>> {
    return apiWrapper<{ recoveryCodes: string[] }>(async () => (await api.post<ApiResponse<{ recoveryCodes: string[] }>>("/auth/2fa/recovery-codes", { password, code })).data, { showToast: false });
}
