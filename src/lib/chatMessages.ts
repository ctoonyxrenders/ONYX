// Chat message helpers shared by the client and admin chat pages.
import type { MessageType } from "@/types/api";
import { sanitizeSafetyWarning } from "@/lib/chatSafety";

// Same cap as the server (sockets/chat.socket.js MAX_MESSAGE_LENGTH) — keep the two in step.
export const MAX_MESSAGE_LENGTH = 5000;

// A message from the history API in the shape the chat pages render.
export function toChatMessage(msg: MessageType) {
  return {
    _id: msg._id,
    conversationId: msg.conversationId,
    senderId: typeof msg.senderId === "object" ? msg.senderId._id : msg.senderId,
    senderInfo:
      typeof msg.senderId === "object"
        ? { name: msg.senderId.name, profilePic: msg.senderId.profilePic, role: msg.senderId.role }
        : undefined,
    type: msg.type,
    content: msg.content,
    fileUrl: msg.fileUrl,
    metadata: msg.metadata,
    createdAt: msg.createdAt,
    status: (msg as { status?: string }).status, // server-confirmed: sent / delivered
    // 5C-1: a recipient-only warning, only when the server sent one (allowlisted shape)
    safetyWarning: sanitizeSafetyWarning((msg as { safetyWarning?: unknown }).safetyWarning) ?? undefined,
  };
}

// Adds messages that aren't on screen yet (after a reconnect), never twice, in time order. A
// message still shown as this page's local copy (sending / not sent) is replaced by the server's
// stored copy with the same browser id (metadata.clientTempId) — never shown twice.
export function mergeMessages<T extends { _id: string; createdAt?: string; tempId?: string; metadata?: unknown }>(current: T[], incoming: T[]): T[] {
  const stored = new Set(incoming.map((m) => (m && m.metadata && typeof m.metadata === "object" ? (m.metadata as { clientTempId?: unknown }).clientTempId : undefined)).filter((t): t is string => typeof t === "string"));
  if (stored.size) current = current.filter((m) => !(m.tempId && m._id === m.tempId && stored.has(m.tempId)));
  const seen = new Set(current.map((m) => m._id));
  const added = incoming.filter((m) => m && m._id && !seen.has(m._id) && (seen.add(m._id), true));
  if (!added.length) return current;
  const at = (m: T) => Date.parse(m.createdAt ?? "") || 0;
  return [...current, ...added].sort((a, b) => at(a) - at(b));
}
