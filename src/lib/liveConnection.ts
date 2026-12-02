// Live-chat connection status (Phase 5C-2A). Pure helpers, used by DashboardShell.
// - "auth"     : the server refused this browser's session for live chat (e.g. signed out
//                elsewhere, password changed, token expired) → a subtle "sign in again" banner;
// - "offline"  : the connection has been down longer than the grace period → a quiet note;
// - "ok"       : connected (or a brief interruption still inside the grace period → nothing shown).
// Never shows the server's error text or anything about the token.

export type LiveStatus = "ok" | "offline" | "auth";
export const OFFLINE_GRACE_MS = 15000; // ordinary network blips shorter than this show nothing

// Messages the server's Socket.IO auth middleware uses (socket.auth.js) — nothing else counts as
// a sign-in problem.
const AUTH_ERRORS = new Set(["No token provided", "Invalid token", "User not found", "Authentication error"]);

export function isAuthConnectError(err: unknown): boolean {
  const msg = err && typeof err === "object" ? (err as { message?: unknown }).message : undefined;
  return typeof msg === "string" && AUTH_ERRORS.has(msg);
}

export const LIVE_STATUS_TEXT: Record<Exclude<LiveStatus, "ok">, string> = {
  auth: "Live chat updates are paused because your session needs to be renewed. Please sign in again.",
  offline: "Reconnecting to live chat… Messages will appear when the connection is back.",
};

// The handshake `auth` for Socket.IO: the same login token the HTTP API already sends as a Bearer
// header (only used by the server when the session cookie is missing). Never put in the URL.
export function socketAuthPayload(read: () => string | null): { token?: string } {
  try {
    const t = read();
    return typeof t === "string" && t.length > 0 && t.length <= 4096 ? { token: t } : {};
  } catch {
    return {};
  }
}
