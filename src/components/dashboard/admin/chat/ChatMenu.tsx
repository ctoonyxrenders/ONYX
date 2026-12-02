"use client";
// Admin Unified Inbox: every client conversation (one per client), newest activity first, with
// unread counts, search and filters (All · Unread · Awaiting reply · New inquiries). List rules
// live in lib/inbox.ts. A click is the only way a conversation opens (it is then joined and marked
// read by the conversation page) — the list never navigates, joins or marks read by itself.
import { errorSummary } from "@/lib/safeLog";
import { imageSrc, initials } from "@/lib/avatar";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Alert, Avatar, Badge, Button, Input, Skeleton, Tag } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useRouter, usePathname } from "next/navigation";
import { getAllConversationsApi } from "@/app/api/backend/chat";
import { getAllProjects } from "@/app/api/backend/admin";
import { getSocket } from "@/lib/socket";
import { conversationIdFromPath } from "@/lib/chatAlerts";
import {
  INBOX_FILTERS,
  applyLiveMessage,
  applyUnreadReset,
  filterCounts,
  isAwaitingReply,
  isNewInquiry,
  previewText,
  timeLabel,
  totalUnread,
  visibleConversations,
  type InboxConversation,
  type InboxFilter,
} from "@/lib/inbox";

const BRAND = "#114046";

// Ids of clients with at least one active project (for "New inquiries"); null if unavailable.
async function clientsWithProjects(): Promise<Set<string> | null> {
  const ids = new Set<string>();
  for (let page = 1; page <= 40; page++) {
    const res = await getAllProjects(page, 50);
    if (!res.success || !res.data) return null;
    for (const p of res.data) if (p.clientId?._id) ids.add(String(p.clientId._id));
    if (page >= (res.meta?.totalpage ?? 1)) return ids;
  }
  return ids;
}

const EMPTY: Record<InboxFilter, string> = {
  all: "No conversations yet. A client's conversation appears here once it is opened.",
  unread: "You're all caught up — no unread messages.",
  awaiting: "No client is waiting for a reply.",
  new: "No conversations from clients without a project.",
};

export default function ChatMenu() {
  const [conversations, setConversations] = useState<InboxConversation[]>([]);
  const [withProject, setWithProject] = useState<Set<string> | null>(null);
  const [projects, setProjects] = useState<"loading" | "ready" | "failed">("loading"); // for "New inquiries"
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string>("");
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const listRef = useRef<InboxConversation[]>([]); // the current list, for socket handlers
  listRef.current = conversations;

  const router = useRouter();
  const pathname = usePathname();
  const socket = getSocket();
  // The open conversation comes only from the URL (a direct link is never overridden).
  const currentConversationId = conversationIdFromPath(pathname) || "";

  // ---- Load: all conversations (admin), plus which clients have a project ----
  const load = useCallback(async () => {
    try {
      const res = await getAllConversationsApi();
      if (res.success && res.data) {
        // A conversation whose client account was deleted has no client to show — skip it.
        setConversations((res.data as InboxConversation[]).filter((c) => c && c.clientId));
        setStatus("ready");
      } else {
        setError(res.message || "Could not load conversations.");
        setStatus((s) => (s === "ready" ? s : "error")); // keep a loaded list on a failed refresh
      }
    } catch (err) {
      console.error("Error fetching conversations:", errorSummary(err));
      setError("Could not load conversations.");
      setStatus((s) => (s === "ready" ? s : "error"));
    }
    clientsWithProjects()
      .then((ids) => {
        setWithProject(ids);
        setProjects(ids ? "ready" : "failed");
      })
      .catch(() => {
        setWithProject(null);
        setProjects("failed");
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ---- Open Chat ----
  const openChat = useCallback(
    (conversationId: string) => {
      // The conversation page joins (and marks read) when it opens — once, for this id only.
      router.push(`/dashboard/admin/chat/${conversationId}`);
    },
    [router]
  );

  // ---- Live updates: new messages (server unread counts), reads elsewhere, reconnects ----
  useEffect(() => {
    if (!socket) return;
    const onMessage = (msg: Parameters<typeof applyLiveMessage>[1]) => {
      const next = applyLiveMessage(listRef.current, msg);
      if (next) setConversations(next);
      else load(); // a conversation not listed yet (e.g. a new client)
    };
    const onUnreadReset = (p: { conversationId?: string; adminUnread?: number }) => {
      if (p && typeof p.conversationId === "string" && p.adminUnread === 0) setConversations((prev) => applyUnreadReset(prev, p.conversationId!));
    };
    const onReconnect = () => load(); // messages may have arrived while disconnected
    socket.on("receive_message", onMessage);
    socket.on("unread_reset", onUnreadReset);
    socket.io.on("reconnect", onReconnect);
    return () => {
      socket.off("receive_message", onMessage);
      socket.off("unread_reset", onUnreadReset);
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, load]);

  const visible = useMemo(() => visibleConversations(conversations, filter, searchQuery, withProject), [conversations, filter, searchQuery, withProject]);
  const counts = useMemo(() => filterCounts(conversations, withProject), [conversations, withProject]);
  const unreadTotal = totalUnread(conversations);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000); // keeps "5m" / "now" labels fresh
    return () => clearInterval(t);
  }, []);

  // ---- UI ----
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col bg-white">
      <div className="border-b border-gray-200 px-4 pb-3 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="m-0 text-lg font-semibold" style={{ color: BRAND }}>Inbox</h2>
          {unreadTotal > 0 && <Badge count={unreadTotal} overflowCount={99} style={{ backgroundColor: BRAND }} aria-label={`${unreadTotal} unread messages`} />}
        </div>
        <Input
          placeholder="Name, email or message"
          aria-label="Search conversations"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          prefix={<SearchOutlined className="text-gray-400" />}
          allowClear
        />
        <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Filter conversations">
          {INBOX_FILTERS.map((f) => {
            const n = counts[f.key];
            const active = filter === f.key;
            // "New inquiries" needs the project list: disabled while it loads, and if it failed.
            const unavailable = f.key === "new" && n === null;
            const why = projects === "failed" ? "Projects couldn't be loaded, so new inquiries can't be identified right now." : "Checking projects…";
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                disabled={unavailable}
                title={unavailable ? why : f.hint}
                aria-describedby={unavailable ? "inbox-new-status" : undefined}
                onClick={() => setFilter(f.key)}
                className={`inline-flex min-h-[32px] min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#114046] disabled:cursor-not-allowed disabled:opacity-50 ${
                  active ? "border-[#114046] bg-[#114046] text-white" : "border-gray-200 bg-white text-gray-700 hover:border-[#114046]/40 hover:bg-[#114046]/5"
                }`}
              >
                {f.label}
                {n !== null && status === "ready" && <span className={active ? "text-white/80" : "text-gray-500"}>{n}</span>}
              </button>
            );
          })}
        </div>
        {counts.new === null && status === "ready" && (
          <p id="inbox-new-status" className="mb-0 mt-1.5 text-[11px] text-gray-500" role="status">
            {projects === "failed" ? "New inquiries unavailable: projects couldn't be loaded." : "Checking projects…"}
          </p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto" aria-busy={status === "loading"}>
        {status === "loading" ? (
          <div className="space-y-4 p-4" aria-label="Loading conversations">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} avatar={{ size: "default" }} title={{ width: "50%" }} paragraph={{ rows: 1, width: "85%" }} active />
            ))}
          </div>
        ) : status === "error" ? (
          <div className="p-4">
            <Alert
              type="error"
              showIcon
              message="Conversations unavailable"
              description={error}
              action={<Button size="small" onClick={() => { setStatus("loading"); load(); }}>Retry</Button>}
            />
          </div>
        ) : visible.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-gray-500">
            {searchQuery.trim() ? `No conversations match "${searchQuery.trim()}".` : EMPTY[filter]}
          </p>
        ) : (
          <ul className="m-0 list-none p-0" aria-label="Conversations">
            {visible.map((conv) => {
              const isSelected = conv._id === currentConversationId;
              const unread = conv.adminUnread || 0;
              const awaiting = isAwaitingReply(conv);
              const inquiry = isNewInquiry(conv, withProject);
              return (
                <li key={conv._id}>
                  <button
                    type="button"
                    onClick={() => openChat(conv._id)}
                    aria-current={isSelected ? "true" : undefined}
                    aria-label={`${conv.clientId.name}${unread ? `, ${unread} unread` : ""}${awaiting ? ", awaiting your reply" : ""}`}
                    className={`flex w-full items-start gap-3 border-l-[3px] px-3 py-3 text-left transition-colors focus:outline-none focus-visible:bg-[#114046]/5 ${
                      isSelected ? "border-[#114046] bg-[#114046]/[0.06]" : "border-transparent hover:bg-gray-50"
                    }`}
                  >
                    <Badge dot={unread > 0} offset={[-4, 4]}>
                      <Avatar src={imageSrc(conv.clientId.profilePic)} style={{ backgroundColor: "#bac3c8", color: BRAND }}>
                        {initials(conv.clientId.name)}
                      </Avatar>
                    </Badge>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate ${unread ? "font-semibold text-gray-900" : "font-medium text-gray-800"}`}>{conv.clientId.name}</span>
                        <span className={`shrink-0 text-xs ${unread ? "font-medium text-[#114046]" : "text-gray-500"}`}>{timeLabel(conv.lastMessage?.createdAt, now)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className={`truncate text-[13px] ${unread ? "text-gray-800" : "text-gray-500"}`}>{previewText(conv)}</span>
                        {unread > 0 && <Badge count={unread} overflowCount={99} style={{ backgroundColor: BRAND }} />}
                      </span>
                      {(awaiting || inquiry) && (
                        <span className="mt-1 flex flex-wrap gap-1">
                          {awaiting && <Tag bordered={false} className="m-0 bg-amber-50 text-[11px] text-amber-800">Awaiting reply</Tag>}
                          {inquiry && <Tag bordered={false} className="m-0 bg-cyan-50 text-[11px] text-cyan-800">New inquiry</Tag>}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
