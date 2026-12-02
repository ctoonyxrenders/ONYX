// Keeps an open chat in step after the connection drops: on reconnect the conversation is joined
// again and messages sent meanwhile are fetched (merged without duplicates by the caller). Server
// refusals ("Not authorized", "Message is too long…") are shown to the user.
import { useEffect } from "react";
import type { Socket } from "socket.io-client";

export function useChatReconnect(
  socket: Socket | null,
  conversationId: string | null | undefined,
  catchUp: () => void,
  showError: (text: string) => void
) {
  useEffect(() => {
    if (!socket || !conversationId) return;
    const onReconnect = () => {
      socket.emit("join_conversation", { conversationId });
      catchUp();
    };
    const onError = (text: unknown) => {
      if (typeof text === "string" && text.trim()) showError(text);
    };
    socket.io.on("reconnect", onReconnect);
    socket.on("error_message", onError);
    return () => {
      socket.io.off("reconnect", onReconnect);
      socket.off("error_message", onError);
    };
  }, [socket, conversationId, catchUp, showError]);
}
