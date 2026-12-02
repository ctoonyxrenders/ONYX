// Admin Unified Inbox — pure list logic (tested in tests/api/inbox.test.mjs). Everything here is
// derived from data the backend already stores; nothing is invented or persisted:
// - order: the latest message (not the conversation's updatedAt, which also changes when a
//   conversation is merely read), then when the conversation was opened;
// - "Unread": the server's adminUnread count;
// - "Awaiting reply": the latest message was written by the client;
// - "New inquiries": the client has no active project (a conversation without a project).
// Starred/pinned and archived need new stored fields — not available yet (see
// planning/client-change-2-messaging.md).
import type { AllConversationApiResponse } from "@/types/api";

export type InboxConversation = AllConversationApiResponse;
export type InboxFilter = "all" | "unread" | "awaiting" | "new";

export const INBOX_FILTERS: { key: InboxFilter; label: string; hint: string }[] = [
  { key: "all", label: "All", hint: "Every client conversation" },
  { key: "unread", label: "Unread", hint: "Messages you haven't read yet" },
  { key: "awaiting", label: "Awaiting reply", hint: "The client wrote last" },
  { key: "new", label: "New inquiries", hint: "Clients without an active project" },
];

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) || 0 : 0);

// When the conversation last had a message (or, with none yet, when it was opened).
export const lastActivity = (c: InboxConversation) => time(c.lastMessage?.createdAt) || time(c.createdAt);

export const sortInbox = (list: InboxConversation[]) => [...list].sort((a, b) => lastActivity(b) - lastActivity(a));

const senderRole = (c: InboxConversation): string | undefined => {
  const m = c.lastMessage as (InboxConversation["lastMessage"] & { senderInfo?: { role?: string } }) | null;
  if (!m) return undefined;
  return (typeof m.senderId === "object" && m.senderId ? m.senderId.role : undefined) ?? m.senderInfo?.role;
};

export const isUnread = (c: InboxConversation) => (c.adminUnread || 0) > 0;
export const isAwaitingReply = (c: InboxConversation) => senderRole(c) === "client";
// `withProject`: ids of clients with at least one active project; null while unknown.
export const isNewInquiry = (c: InboxConversation, withProject: Set<string> | null) => !!withProject && !withProject.has(String(c.clientId?._id));

export function matchesFilter(c: InboxConversation, filter: InboxFilter, withProject: Set<string> | null) {
  if (filter === "unread") return isUnread(c);
  if (filter === "awaiting") return isAwaitingReply(c);
  if (filter === "new") return isNewInquiry(c, withProject);
  return true;
}

// Name, email or the latest message's text; case-insensitive.
export function matchesSearch(c: InboxConversation, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const text = typeof c.lastMessage?.content === "string" ? c.lastMessage.content : "";
  return [c.clientId?.name, c.clientId?.email, text].some((v) => typeof v === "string" && v.toLowerCase().includes(q));
}

export function visibleConversations(list: InboxConversation[], filter: InboxFilter, query: string, withProject: Set<string> | null) {
  return sortInbox(list).filter((c) => matchesFilter(c, filter, withProject) && matchesSearch(c, query));
}

export function filterCounts(list: InboxConversation[], withProject: Set<string> | null): Record<InboxFilter, number | null> {
  return {
    all: list.length,
    unread: list.filter(isUnread).length,
    awaiting: list.filter(isAwaitingReply).length,
    new: withProject ? list.filter((c) => isNewInquiry(c, withProject)).length : null,
  };
}

export const totalUnread = (list: InboxConversation[]) => list.reduce((sum, c) => sum + (c.adminUnread || 0), 0);

// One line for the list: "You: …" when the studio wrote last; attachments and cards get a label.
export function previewText(c: InboxConversation) {
  const m = c.lastMessage;
  if (!m) return "No messages yet";
  const label: Record<string, string> = { image: "Image", file: "File", video: "Video", project: "Project details", invoice: "Invoice", projectFile: "Project file" };
  const type = m.type as string;
  const body = label[type] ?? (typeof m.content === "string" ? m.content.replace(/\s+/g, " ").trim() : "");
  return senderRole(c) === "admin" ? `You: ${body}` : body;
}

// "now", "5m", "3h", "Yesterday", weekday within a week, then "12 Oct" (or with the year).
export function timeLabel(iso: string | null | undefined, now = new Date()) {
  const t = time(iso);
  if (!t) return "";
  const d = new Date(t);
  const mins = Math.floor((now.getTime() - t) / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return `${Math.floor(mins / 60)}h`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  if (mins < 7 * 24 * 60) return d.toLocaleDateString("en-GB", { weekday: "short" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) });
}

// A live "receive_message" applied to the list. Returns null when the conversation isn't listed
// (the caller reloads the list). The unread count comes from the server, never guessed.
type LiveMessage = { _id: string; conversationId: string; type: string; content: unknown; createdAt: string; senderId: unknown; senderInfo?: { name?: string; role?: string }; adminUnread?: number };
export function applyLiveMessage(list: InboxConversation[], msg: LiveMessage): InboxConversation[] | null {
  if (!msg || !list.some((c) => c._id === msg.conversationId)) return null;
  return list.map((c) =>
    c._id !== msg.conversationId
      ? c
      : ({
          ...c,
          lastMessage: { ...(c.lastMessage || {}), ...msg, senderId: { _id: String(msg.senderId), name: msg.senderInfo?.name ?? "", role: msg.senderInfo?.role ?? "" } },
          adminUnread: typeof msg.adminUnread === "number" ? msg.adminUnread : c.adminUnread,
        } as InboxConversation)
  );
}

// "unread_reset" from the server (read in this or another tab).
export const applyUnreadReset = (list: InboxConversation[], conversationId: string) =>
  list.map((c) => (c._id === conversationId ? { ...c, adminUnread: 0 } : c));
