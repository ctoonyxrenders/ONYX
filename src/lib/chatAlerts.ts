// Pure decisions for in-app chat alerts (tested): which socket events are alerts, whether the
// user is already looking at that conversation, and whether this tab should show/sound it.
import type { DashboardRole } from "@/lib/dashboardRoutes";

export type ChatAlert = { messageId: string; conversationId: string; title: string; preview: string };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const id = (v: unknown) => (typeof v === "string" && /^[a-f0-9]{24}$/i.test(v) ? v : null);

// Client side: the server's "chat_notification" (studio → this client).
export function fromClientNotification(p: unknown): ChatAlert | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const messageId = id(o.messageId), conversationId = id(o.conversationId);
  if (!messageId || !conversationId) return null;
  return { messageId, conversationId, title: `New message from ${str(o.from, 60) || "Onyx Renders"}`, preview: str(o.preview, 120) };
}

// Admin side: "receive_message" on the admins' room — only messages a client sent are alerts.
export function fromAdminReceive(p: unknown): ChatAlert | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const sender = (o.senderInfo || {}) as Record<string, unknown>;
  if (sender.role !== "client") return null;
  const messageId = id(o._id), conversationId = id(o.conversationId);
  if (!messageId || !conversationId) return null;
  const text = typeof o.content === "string" ? o.content.replace(/\s+/g, " ").trim() : "";
  const preview = o.type === "text" || !o.type ? text : o.type === "image" ? "Sent an image" : "Sent a file";
  return { messageId, conversationId, title: `New message from ${str(sender.name, 60) || "a client"}`, preview: preview.length > 120 ? `${preview.slice(0, 117)}…` : preview };
}

// Is the user looking at this conversation right now? (Then the open chat shows it — no alert.)
export function isViewingConversation(area: DashboardRole, pathname: string | null, conversationId: string): boolean {
  const p = (pathname || "").replace(/\/+$/, "");
  return area === "client" ? p === "/dashboard/client/chat" : p === `/dashboard/admin/chat/${conversationId}`;
}

export const chatPath = (area: DashboardRole, conversationId: string) =>
  area === "client" ? "/dashboard/client/chat/" : `/dashboard/admin/chat/${conversationId}/`;

// One alert per message, only in a visible tab, never for the conversation already open.
export function shouldAlert({ visible, viewing, alreadySeen }: { visible: boolean; viewing: boolean; alreadySeen: boolean }) {
  return visible && !viewing && !alreadySeen;
}

// The conversation named in an admin chat URL (/dashboard/admin/chat/<id>), or null on the list.
export function conversationIdFromPath(pathname: string | null): string | null {
  const m = /^\/dashboard\/admin\/chat\/([a-f0-9]{24})\/?$/i.exec(pathname || "");
  return m ? m[1] : null;
}
