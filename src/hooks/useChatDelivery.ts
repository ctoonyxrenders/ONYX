// Reliable sending, receipts and typing for an open chat (client page and admin conversation).
// - send(): one send at a time per click (a synchronous lock — double clicks/Enter can't send
//   twice), acknowledged by the server; no acknowledgement → "Not sent" with a safe Retry (same
//   browser id: the server never stores it twice);
// - receipts: live "message_status" (delivered) and "read_receipt" (read) from the server, plus
//   the last-seen times from history; nothing is shown that the server hasn't confirmed;
// - mark_read: while the chat is open AND visible, new messages from the other side are reported
//   read (the server accepts it only from a socket that joined this conversation);
// - typing: "typing…" sent at most every 2 s and stopped after 3 s idle / on send; received
//   "typing…" clears on stop, after 6 s without news, or when the other side disconnects.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { applyReadReceipt, applyStatus, dropLocal, markLocal, reconcile, type ChatSide, type DeliverableMessage, type ReadState } from "@/lib/chatDelivery";
import { parseStudioGuard, type StudioGuard } from "@/lib/studioMessageGuard";

const ACK_TIMEOUT_MS = 15000;
const TYPING_EVERY_MS = 2000;
const TYPING_IDLE_MS = 3000;
const TYPING_SHOWN_MS = 6000;

type Outgoing = { conversationId: string; tempId: string } & Record<string, unknown>;
type Ack = { ok: boolean; message?: DeliverableMessage; error?: string; guard?: unknown };
export type GuardPrompt = { tempId: string; content: string; guard: StudioGuard };

export function useChatDelivery<T extends DeliverableMessage>({
  socket,
  conversationId,
  userId,
  setMessages,
  onGuard,
}: {
  socket: Socket | null;
  conversationId: string | null | undefined;
  userId: string | null | undefined;
  setMessages: React.Dispatch<React.SetStateAction<T[]>>;
  // 5C-4 (Studio only): the server asked for confirmation / refused a credential request
  onGuard?: (prompt: GuardPrompt) => void;
}) {
  const [readState, setReadState] = useState<ReadState>({ adminLastSeen: null, clientLastSeen: null });
  const [typingName, setTypingName] = useState<string>("");
  const sending = useRef(false);
  const outbox = useRef(new Map<string, Outgoing>());
  const typingShown = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingIdle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSent = useRef(0);
  const lastMarkRead = useRef(0);

  // ---- sending ----
  // Call begin() synchronously when the user presses Send; false = a send is already starting.
  const begin = useCallback(() => {
    if (sending.current) return false;
    sending.current = true;
    return true;
  }, []);
  // Released shortly after, not at once: a text send finishes in the same tick, before the
  // cleared input re-renders, so an immediate second click would still see the old text.
  const end = useCallback(() => {
    setTimeout(() => {
      sending.current = false;
    }, 300);
  }, []);

  const emitSend = useCallback(
    (payload: Outgoing) => {
      if (!socket) {
        setMessages((prev) => markLocal(prev, payload.tempId, "failed", "Not connected. Check your connection and retry."));
        return;
      }
      outbox.current.set(payload.tempId, payload);
      socket.timeout(ACK_TIMEOUT_MS).emit("send_message", payload, (err: Error | null, res?: Ack) => {
        if (err || !res) {
          setMessages((prev) => markLocal(prev, payload.tempId, "failed", "No confirmation from the server. Check your connection and retry."));
          return;
        }
        if (res.ok && res.message) {
          outbox.current.delete(payload.tempId);
          setMessages((prev) => reconcile(prev, res.message as T));
        } else {
          setMessages((prev) => markLocal(prev, payload.tempId, "failed", res.error || "Not sent."));
          const guard = parseStudioGuard(res.guard);
          if (guard && onGuard) onGuard({ tempId: payload.tempId, content: typeof payload.content === "string" ? payload.content : "", guard });
        }
      });
    },
    [socket, setMessages, onGuard]
  );

  // 5C-4: "Send anyway" — the same message again with the server's one-time confirmation token.
  const confirmSend = useCallback(
    (tempId: string, token: string) => {
      const payload = outbox.current.get(tempId);
      if (!payload) return;
      setMessages((prev) => markLocal(prev, tempId, "sending"));
      emitSend({ ...payload, confirmToken: token });
    },
    [emitSend, setMessages]
  );
  // 5C-4: "Edit message" — the unsent draft leaves the list (it was never stored or delivered).
  const discardLocal = useCallback(
    (tempId: string) => {
      outbox.current.delete(tempId);
      setMessages((prev) => dropLocal(prev, tempId));
    },
    [setMessages]
  );

  const retry = useCallback(
    (tempId: string) => {
      const payload = outbox.current.get(tempId);
      if (!payload) return;
      setMessages((prev) => markLocal(prev, tempId, "sending"));
      emitSend(payload);
    },
    [emitSend, setMessages]
  );

  // ---- typing (outgoing) ----
  const stopTyping = useCallback(() => {
    if (typingIdle.current) clearTimeout(typingIdle.current);
    typingIdle.current = null;
    if (lastTypingSent.current && socket && conversationId) socket.emit("typing_stop", { conversationId });
    lastTypingSent.current = 0;
  }, [socket, conversationId]);

  const onTypingInput = useCallback(
    (value: string) => {
      if (!socket || !conversationId) return;
      if (!value.trim()) return stopTyping();
      const now = Date.now();
      if (now - lastTypingSent.current > TYPING_EVERY_MS) {
        socket.emit("typing_start", { conversationId });
        lastTypingSent.current = now;
      }
      if (typingIdle.current) clearTimeout(typingIdle.current);
      typingIdle.current = setTimeout(stopTyping, TYPING_IDLE_MS);
    },
    [socket, conversationId, stopTyping]
  );

  // ---- read: report while open and visible ----
  const markRead = useCallback(() => {
    if (!socket || !conversationId || typeof document === "undefined" || document.visibilityState !== "visible") return;
    const now = Date.now();
    if (now - lastMarkRead.current < 1000) return;
    lastMarkRead.current = now;
    socket.emit("mark_read", { conversationId });
  }, [socket, conversationId]);

  // ---- server events for this conversation ----
  useEffect(() => {
    if (!socket || !conversationId) return;
    const onStatus = (p: { conversationId?: string; messageId?: string; status?: string }) => {
      if (p?.conversationId === conversationId && typeof p.messageId === "string" && typeof p.status === "string") {
        setMessages((prev) => applyStatus(prev, p.messageId!, p.status!));
      }
    };
    const onRead = (p: { conversationId?: string; side?: string; lastSeen?: string }) => {
      if (p?.conversationId === conversationId) setReadState((r) => applyReadReceipt(r, p.side, p.lastSeen));
    };
    const onTyping = (p: { userId?: string; userName?: string; isTyping?: boolean }) => {
      if (!p || String(p.userId) === String(userId)) return;
      if (typingShown.current) clearTimeout(typingShown.current);
      if (p.isTyping) {
        setTypingName(p.userName || "Someone");
        typingShown.current = setTimeout(() => setTypingName(""), TYPING_SHOWN_MS);
      } else setTypingName("");
    };
    const onIncoming = (m: { conversationId?: string; senderId?: unknown }) => {
      if (m?.conversationId !== conversationId) return;
      if (String(m.senderId) !== String(userId)) {
        setTypingName(""); // the message arrived: no longer typing
        markRead();
      }
    };
    const onVisible = () => markRead();
    socket.on("message_status", onStatus);
    socket.on("read_receipt", onRead);
    socket.on("user_typing", onTyping);
    socket.on("receive_message", onIncoming);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      socket.off("message_status", onStatus);
      socket.off("read_receipt", onRead);
      socket.off("user_typing", onTyping);
      socket.off("receive_message", onIncoming);
      document.removeEventListener("visibilitychange", onVisible);
      if (typingShown.current) clearTimeout(typingShown.current);
      setTypingName("");
      stopTyping();
    };
  }, [socket, conversationId, userId, setMessages, markRead, stopTyping]);

  // New conversation: start from what its history says.
  useEffect(() => {
    setReadState({ adminLastSeen: null, clientLastSeen: null });
  }, [conversationId]);

  const acceptHistoryReadState = useCallback((r: Partial<ReadState> | null | undefined) => {
    if (!r) return;
    setReadState((cur) => applyReadReceipt(applyReadReceipt(cur, "admin", r.adminLastSeen ?? null), "client", r.clientLastSeen ?? null));
  }, []);

  return { begin, end, emitSend, retry, confirmSend, discardLocal, readState, acceptHistoryReadState, typingName, onTypingInput, stopTyping };
}

export type ChatDelivery = ReturnType<typeof useChatDelivery>;
export type { ChatSide };
