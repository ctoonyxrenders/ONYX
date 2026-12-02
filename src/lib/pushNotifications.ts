// Browser side of desktop (Web Push) notifications. Turning them on needs: a browser with service
// workers + Push API + Notifications, a secure origin (HTTPS, or localhost), the user's
// permission, and push configured on the server. Each missing piece is reported, not hidden.
import { deletePushSubscription, getPushConfig, savePushSubscription } from "@/app/api/backend/push";

export const PUSH_SW_URL = "/push-sw.js";

export type PushAvailability =
  | { ok: true }
  | { ok: false; reason: "ios-install" | "unsupported" | "insecure" | "server-off" | "blocked"; message: string };

const MESSAGES = {
  // iPhone/iPad: Web Push works only in the app added to the Home Screen (iOS/iPadOS 16.4+), never in a Safari tab.
  "ios-install": "On iPhone and iPad, notifications work in the installed app: in Safari tap Share → Add to Home Screen, open Onyx Renders from your Home Screen, then turn notifications on here.",
  unsupported: "This browser doesn't support desktop notifications.",
  insecure: "Desktop notifications need a secure (HTTPS) connection.",
  "server-off": "Desktop notifications aren't available yet.",
  blocked: "Notifications are blocked for this site in your browser settings.",
} as const;

type Env = { hasServiceWorker: boolean; hasPushManager: boolean; hasNotification: boolean; isSecureContext: boolean; permission?: string; isIOS?: boolean; isStandalone?: boolean };

// Pure check (tested): what stops desktop notifications here, if anything.
export function pushAvailability(env: Env, serverEnabled: boolean): PushAvailability {
  if (env.isIOS && !env.isStandalone) return { ok: false, reason: "ios-install", message: MESSAGES["ios-install"] };
  if (!env.hasServiceWorker || !env.hasPushManager || !env.hasNotification) return { ok: false, reason: "unsupported", message: MESSAGES.unsupported };
  if (!env.isSecureContext) return { ok: false, reason: "insecure", message: MESSAGES.insecure };
  if (!serverEnabled) return { ok: false, reason: "server-off", message: MESSAGES["server-off"] };
  if (env.permission === "denied") return { ok: false, reason: "blocked", message: MESSAGES.blocked };
  return { ok: true };
}

export function browserEnv(): Env {
  if (typeof window === "undefined") return { hasServiceWorker: false, hasPushManager: false, hasNotification: false, isSecureContext: false };
  return {
    hasServiceWorker: "serviceWorker" in navigator,
    hasPushManager: "PushManager" in window,
    hasNotification: "Notification" in window,
    isSecureContext: window.isSecureContext,
    permission: "Notification" in window ? Notification.permission : undefined,
    // iPadOS reports a Mac user agent: a Mac with touch is an iPad.
    isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    isStandalone: window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true,
  };
}

// VAPID public key (base64url) → bytes for pushManager.subscribe.
export function urlBase64ToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (base64Url.length % 4)) % 4);
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function currentAvailability(): Promise<{ availability: PushAvailability; publicKey: string | null }> {
  const env = browserEnv();
  const config = env.hasServiceWorker ? await getPushConfig() : null;
  const enabled = !!(config && config.success && config.data?.enabled && config.data.publicKey);
  return { availability: pushAvailability(env, enabled), publicKey: enabled ? config!.data!.publicKey : null };
}

async function existingSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration(PUSH_SW_URL);
  return reg ? reg.pushManager.getSubscription() : null;
}

export async function isPushOn(): Promise<boolean> {
  if (!browserEnv().hasServiceWorker) return false;
  return !!(await existingSubscription());
}

// Asks for permission (from a user click), subscribes this browser and registers it with the server.
export async function turnPushOn(publicKey: string): Promise<{ ok: boolean; message: string }> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return { ok: false, message: MESSAGES.blocked };
  const reg = await navigator.serviceWorker.register(PUSH_SW_URL, { scope: "/dashboard/" });
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource }));
  const res = await savePushSubscription(sub.toJSON());
  if (!res.success) {
    await sub.unsubscribe().catch(() => {});
    return { ok: false, message: res.message || "Could not turn on desktop notifications." };
  }
  return { ok: true, message: "Desktop notifications are on for this browser." };
}

// This browser's push address, if it has one (sent with logout so the server removes just this device).
export async function currentPushEndpoint(): Promise<string | null> {
  if (!browserEnv().hasServiceWorker) return null;
  const sub = await existingSubscription();
  return sub ? sub.endpoint : null;
}

// Removes this browser's subscription (server first, then the browser). Also used on logout.
export async function turnPushOff(): Promise<void> {
  if (!browserEnv().hasServiceWorker) return;
  const sub = await existingSubscription();
  if (!sub) return;
  await deletePushSubscription(sub.endpoint).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

// Phase 4J — notification click on a tab the push worker can't navigate (not controlled by it):
// the worker asks the page to move itself. Only this site's /dashboard/ paths are accepted (the
// same rule as the worker's link check); anything else is ignored.
export const NOTIFICATION_OPEN_MESSAGE = "onyx-open";
const DASHBOARD_PATH = /^\/dashboard\/[A-Za-z0-9/_-]*$/;

export function notificationOpenPath(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { type?: unknown; path?: unknown };
  return d.type === NOTIFICATION_OPEN_MESSAGE && typeof d.path === "string" && DASHBOARD_PATH.test(d.path) ? d.path : null;
}

// Calls `open(path)` when the push worker asks this tab to show a chat. Returns a cleanup function.
export function listenForNotificationOpen(open: (path: string) => void): () => void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return () => {};
  const container = navigator.serviceWorker;
  const onMessage = (event: MessageEvent) => {
    const path = notificationOpenPath(event.data);
    if (path) open(path);
  };
  container.addEventListener("message", onMessage);
  container.startMessages?.(); // deliver messages to this listener (also for tabs the worker doesn't control)
  return () => container.removeEventListener("message", onMessage);
}
