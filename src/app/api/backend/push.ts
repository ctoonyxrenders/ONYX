// Desktop (Web Push) notification settings for the signed-in user.
import type { ApiResponse } from "@/types/api";
import api from "./axios";
import { apiWrapper } from "./wrapper-api";

export type PushConfig = { enabled: boolean; publicKey: string | null };

export async function getPushConfig(): Promise<ApiResponse<PushConfig>> {
    return apiWrapper(async () => (await api.get<ApiResponse<PushConfig>>(`/push/config`)).data);
}

export async function savePushSubscription(subscription: PushSubscriptionJSON): Promise<ApiResponse<null>> {
    return apiWrapper(async () => (await api.post<ApiResponse<null>>(`/push/subscriptions`, { subscription })).data);
}

export async function deletePushSubscription(endpoint: string): Promise<ApiResponse<null>> {
    return apiWrapper(async () => (await api.delete<ApiResponse<null>>(`/push/subscriptions`, { data: { endpoint } })).data);
}
