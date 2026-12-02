// Message delivery states for the chat pages (tested in tests/api/chat-delivery.test.mjs).
// Every state except "sending" comes from the server — nothing is assumed:
// - sending   : shown on this page until the server acknowledges the send;
// - failed    : the server refused it, or no acknowledgement came (it can be retried safely: the
//               server recognises the same browser id and never stores it twice);
// - sent      : the server stored it (its acknowledgement / the stored message);
// - delivered : the recipient's browser reported receiving it (server "message_status");
// - read      : the recipient viewed the conversation after it was sent (server last-seen time,
//               from history or a live "read_receipt").
export type DeliveryState = "sending" | "failed" | "sent" | "delivered" | "read";
export type ChatSide = "admin" | "client";
export type ReadState = { adminLastSeen: string | null; clientLastSeen: string | null };

export type DeliverableMessage = {
  _id: string;
  tempId?: string;
  createdAt?: string;
  status?: string;
  localState?: "sending" | "failed";
  sendError?: string;
  metadata?: { clientTempId?: string } & Record<string, unknown>;
};

export const STATUS_TEXT: Record<DeliveryState, string> = {
  sending: "Sending…",
  failed: "Not sent",
  sent: "Sent",
  delivered: "Delivered",
  read: "Read",
};

// A browser id for one outgoing message (the server keeps it to recognise retries); ≤ 64 chars.
export function newTempId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  const rand = c && typeof c.randomUUID === "function" ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `t-${rand}`.slice(0, 64);
}

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) || 0 : 0);

// The state of one of MY messages, from what the server has confirmed.
export function deliveryState(msg: DeliverableMessage, mySide: ChatSide, read: ReadState): DeliveryState {
  if (msg.localState) return msg.localState;
  const otherSeen = time(mySide === "admin" ? read.clientLastSeen : read.adminLastSeen);
  if (otherSeen && time(msg.createdAt) && otherSeen >= time(msg.createdAt)) return "read";
  if (msg.status === "delivered" || msg.status === "read") return "delivered";
  return "sent";
}

const tempOf = (m: DeliverableMessage) => m.tempId ?? m.metadata?.clientTempId;
const isLocal = (m: DeliverableMessage) => !!m.tempId && m._id === m.tempId;

// The server's copy of a message replaces this page's local one (same browser id); a message
// already shown is updated in place; anything else is added in time order. Never a duplicate.
export function reconcile<T extends DeliverableMessage>(list: T[], server: T): T[] {
  const temp = tempOf(server);
  const clean = { ...server, localState: undefined, sendError: undefined } as T;
  const localIdx = temp ? list.findIndex((m) => isLocal(m) && m.tempId === temp) : -1;
  const sameIdx = list.findIndex((m) => m._id === server._id);
  if (sameIdx !== -1) {
    const next = list.filter((_, i) => i !== localIdx);
    const at = next.findIndex((m) => m._id === server._id);
    next[at] = { ...next[at], ...clean, status: upgrade(next[at].status, clean.status) };
    return next;
  }
  if (localIdx !== -1) {
    const next = [...list];
    next[localIdx] = clean;
    return next;
  }
  return [...list, clean].sort((a, b) => time(a.createdAt) - time(b.createdAt));
}

// Marks a still-local message (by browser id) as sending/failed; a message the server has
// already confirmed is left alone (a late timeout never turns "sent" into "failed").
// 5C-4: removes a message that exists only on this page (never acknowledged by the server), e.g. a
// Studio draft returned to the composer. Server-acknowledged messages are never removed.
export function dropLocal<T extends DeliverableMessage>(list: T[], tempId: string): T[] {
  return list.filter((m) => !(m.tempId === tempId && m.localState && !/^[a-f0-9]{24}$/.test(m._id)));
}

export function markLocal<T extends DeliverableMessage>(list: T[], tempId: string, localState: "sending" | "failed", sendError?: string): T[] {
  return list.map((m) => (isLocal(m) && m.tempId === tempId ? ({ ...m, localState, sendError } as T) : m));
}

const RANK: Record<string, number> = { sent: 0, delivered: 1, read: 2 };
const upgrade = (a?: string, b?: string) => ((RANK[b ?? ""] ?? -1) > (RANK[a ?? ""] ?? -1) ? b : a);

// A server "message_status": statuses only move forward.
export function applyStatus<T extends DeliverableMessage>(list: T[], messageId: string, status: string): T[] {
  return list.map((m) => (m._id === messageId ? ({ ...m, status: upgrade(m.status, status) } as T) : m));
}

// A server "read_receipt": the later of the two times wins.
export function applyReadReceipt(read: ReadState, side: unknown, lastSeen: unknown): ReadState {
  if ((side !== "admin" && side !== "client") || typeof lastSeen !== "string" || !time(lastSeen)) return read;
  const key = side === "admin" ? "adminLastSeen" : "clientLastSeen";
  return time(read[key]) >= time(lastSeen) ? read : { ...read, [key]: lastSeen };
}
