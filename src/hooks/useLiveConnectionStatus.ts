// Live-chat connection status for the dashboard shell (Phase 5C-2A). See src/lib/liveConnection.ts.
// Auth refusals show at once; ordinary network drops only after OFFLINE_GRACE_MS; a successful
// (re)connect clears everything.
import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import { OFFLINE_GRACE_MS, isAuthConnectError, type LiveStatus } from "@/lib/liveConnection";

export function useLiveConnectionStatus(enabled: boolean): LiveStatus {
  const [status, setStatus] = useState<LiveStatus>("ok");
  useEffect(() => {
    if (!enabled) return;
    const socket = getSocket();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const clear = () => {
      if (timer) clearTimeout(timer);
      timer = null;
    };
    const soonOffline = () => {
      if (timer) return;
      timer = setTimeout(() => setStatus((s) => (s === "auth" ? s : "offline")), OFFLINE_GRACE_MS);
    };
    const onConnect = () => {
      clear();
      setStatus("ok");
    };
    const onConnectError = (err: unknown) => {
      if (isAuthConnectError(err)) {
        clear();
        setStatus("auth");
      } else soonOffline();
    };
    const onDisconnect = (reason: string) => {
      if (reason === "io server disconnect") {
        clear();
        setStatus("auth"); // the server ended this session (signed out elsewhere / password changed)
      } else if (reason !== "io client disconnect") soonOffline();
    };
    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.on("disconnect", onDisconnect);
    if (socket.connected) setStatus("ok");
    return () => {
      clear();
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("disconnect", onDisconnect);
    };
  }, [enabled]);
  return enabled ? status : "ok";
}
