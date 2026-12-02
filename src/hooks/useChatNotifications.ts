// In-app chat notifications for both dashboards: an unread badge (server counts — every tab shows
// the same number) and, for new messages outside the open conversation, a short alert and an
// optional chime in the visible tab only. Duplicate deliveries alert once.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { App } from "antd";
import { getSocket } from "@/lib/socket";
import { getUnreadCount } from "@/app/api/backend/chat";
import { getSoundEnabled, playChime } from "@/lib/notificationPrefs";
import { chatPath, fromAdminReceive, fromClientNotification, isViewingConversation, shouldAlert, type ChatAlert } from "@/lib/chatAlerts";
import type { DashboardRole } from "@/lib/dashboardRoutes";

export function useChatNotifications(area: DashboardRole, enabled: boolean): number | null {
  const pathname = usePathname();
  const router = useRouter();
  const { notification } = App.useApp();
  const [unread, setUnread] = useState<number | null>(null); // null: unknown → no badge
  const pathRef = useRef(pathname);
  const seen = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  pathRef.current = pathname;

  // The badge always comes from the server (debounced), so it matches across tabs and resets.
  const refresh = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const res = await getUnreadCount();
      if (res.success && res.data && typeof res.data.unread === "number") setUnread(res.data.unread);
    }, 400);
  }, []);

  useEffect(() => {
    if (enabled) refresh();
  }, [enabled, pathname, refresh]); // also after opening the chat, which marks it read

  useEffect(() => {
    if (!enabled) return;
    const socket = getSocket();
    const handle = (alert: ChatAlert | null) => {
      if (!alert) return;
      refresh();
      const alreadySeen = seen.current.includes(alert.messageId);
      if (!alreadySeen) {
        seen.current = [...seen.current.slice(-199), alert.messageId];
        // This browser received a message from the other side: report it once, so the sender
        // can see "Delivered" (the server accepts it only from the recipient side).
        socket?.emit("message_delivered", { messageId: alert.messageId });
      }
      const viewing = isViewingConversation(area, pathRef.current, alert.conversationId);
      if (!shouldAlert({ visible: document.visibilityState === "visible", viewing, alreadySeen })) return;
      notification.info({
        key: alert.messageId,
        message: alert.title,
        description: alert.preview || undefined,
        placement: "topRight",
        duration: 6,
        onClick: () => {
          notification.destroy(alert.messageId);
          router.push(chatPath(area, alert.conversationId));
        },
        style: { cursor: "pointer" },
      });
      if (getSoundEnabled()) playChime();
    };
    const onClientNotification = (p: unknown) => area === "client" && handle(fromClientNotification(p));
    const onReceive = (p: unknown) => area === "admin" && handle(fromAdminReceive(p));
    socket.on("chat_notification", onClientNotification);
    socket.on("receive_message", onReceive);
    socket.on("unread_reset", refresh);
    socket.io.on("reconnect", refresh);
    return () => {
      socket.off("chat_notification", onClientNotification);
      socket.off("receive_message", onReceive);
      socket.off("unread_reset", refresh);
      socket.io.off("reconnect", refresh);
    };
  }, [enabled, area, notification, refresh, router]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return unread;
}
