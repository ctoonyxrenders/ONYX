// Client Change #2 · Phase 1 — admin Unified Inbox: ordering by the latest message (not updatedAt),
// filters derived from stored data only, search, previews, live updates with the server's unread
// counts, and the list component's wiring (no fake data, no self-navigation, no unbuilt filters).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyLiveMessage, applyUnreadReset, filterCounts, isAwaitingReply, isNewInquiry, lastActivity, matchesSearch, previewText, sortInbox, timeLabel, totalUnread, visibleConversations, INBOX_FILTERS } from "@/lib/inbox";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const id = (n) => n.toString(16).padStart(24, "0");
const conv = (n, { unread = 0, last = null, created = "2026-10-01T00:00:00Z", updated = created, name = `Client ${n}`, email = `c${n}@example.invalid` } = {}) => ({
  _id: id(n), clientId: { _id: id(100 + n), name, email, profilePic: "" }, lastMessage: last, adminUnread: unread, clientUnread: 0, clientLastSeen: null, adminLastSeen: null, createdAt: created, updatedAt: updated, __v: 0,
});
const msg = (role, at, content = "hello", type = "text") => ({ _id: id(900), conversationId: "", senderId: { _id: id(1), name: role, role }, type, content, metaData: { text: "" }, status: "sent", createdAt: at, updatedAt: at, __v: 0 });

test("order: latest message first — reading a conversation (updatedAt) never moves it", () => {
  const a = conv(1, { last: msg("client", "2026-10-20T10:00:00Z"), updated: "2026-10-28T00:00:00Z" }); // read today, old message
  const b = conv(2, { last: msg("client", "2026-10-25T10:00:00Z"), updated: "2026-10-25T10:00:00Z" });
  const c = conv(3, { created: "2026-10-22T00:00:00Z" }); // no messages: placed by when it was opened
  assert.deepEqual(sortInbox([a, b, c]).map((x) => x._id), [id(2), id(3), id(1)]);
  assert.equal(lastActivity(c), Date.parse("2026-10-22T00:00:00Z"));
});

test("filters: unread (server count), awaiting reply (client wrote last), new inquiries (no active project)", () => {
  const a = conv(1, { unread: 2, last: msg("client", "2026-10-25T10:00:00Z") });
  const b = conv(2, { last: msg("admin", "2026-10-24T10:00:00Z") });
  const c = conv(3);
  const withProject = new Set([id(101)]);
  assert.deepEqual(filterCounts([a, b, c], withProject), { all: 3, unread: 1, awaiting: 1, new: 2 });
  assert.deepEqual(filterCounts([a, b, c], null).new, null, "unknown projects: no count, never a guess");
  assert.equal(isNewInquiry(a, null), false);
  assert.equal(isAwaitingReply(b), false);
  assert.deepEqual(visibleConversations([a, b, c], "new", "", withProject).map((x) => x._id), [id(2), id(3)]);
  assert.equal(totalUnread([a, b, c]), 2);
  assert.deepEqual(INBOX_FILTERS.map((f) => f.key), ["all", "unread", "awaiting", "new"], "no starred/archived until they are stored");
});

test("search: name, email or latest message text, case-insensitive", () => {
  const a = conv(1, { name: "QA Client Alpha", last: msg("client", "2026-10-25T10:00:00Z", "Render deadline Friday") });
  assert.ok(matchesSearch(a, "alpha"));
  assert.ok(matchesSearch(a, "C1@EXAMPLE"));
  assert.ok(matchesSearch(a, "deadline"));
  assert.ok(!matchesSearch(a, "beta"));
  assert.ok(matchesSearch(a, "  "));
});

test("previews: 'You:' for studio messages, labels for cards and files", () => {
  assert.equal(previewText(conv(1)), "No messages yet");
  assert.equal(previewText(conv(1, { last: msg("admin", "2026-10-25T10:00:00Z", "See you") })), "You: See you");
  assert.equal(previewText(conv(1, { last: msg("admin", "2026-10-25T10:00:00Z", { x: 1 }, "invoice") })), "You: Invoice");
  assert.equal(previewText(conv(1, { last: msg("client", "2026-10-25T10:00:00Z", "a\n  b") })), "a b");
  assert.equal(previewText(conv(1, { last: msg("client", "2026-10-25T10:00:00Z", null, "projectFile") })), "Project file");
});

test("time labels", () => {
  const now = new Date("2026-10-29T12:00:00");
  assert.equal(timeLabel("2026-10-29T11:59:40", now), "now");
  assert.equal(timeLabel("2026-10-29T11:15:00", now), "45m");
  assert.equal(timeLabel("2026-10-29T08:00:00", now), "4h");
  assert.equal(timeLabel("2026-10-28T20:00:00", now), "Yesterday");
  assert.equal(timeLabel("2026-10-01T10:00:00", now), "1 Oct");
  assert.equal(timeLabel("2025-12-01T10:00:00", now), "1 Dec 2025");
  assert.equal(timeLabel(null, now), "");
});

test("live updates: server unread count applied, unknown conversation → reload, read elsewhere clears", () => {
  const a = conv(1, { unread: 0 });
  const live = { _id: id(901), conversationId: id(1), type: "text", content: "New!", createdAt: "2026-10-29T10:00:00Z", senderId: id(101), senderInfo: { name: "Client 1", role: "client" }, adminUnread: 3 };
  const next = applyLiveMessage([a], live);
  assert.equal(next[0].adminUnread, 3);
  assert.equal(previewText(next[0]), "New!");
  assert.equal(isAwaitingReply(next[0]), true);
  assert.equal(applyLiveMessage([a], { ...live, conversationId: id(9) }), null);
  assert.equal(applyUnreadReset(next, id(1))[0].adminUnread, 0);
});

test("inbox component: real data only, opens on click only, live events handled, states present", () => {
  const s = src("components/dashboard/admin/chat/ChatMenu.tsx");
  assert.match(s, /getAllConversationsApi\(\)/, "complete list (the old paged call re-fetched the same 10)");
  assert.ok(!/getAdminConversationApi/.test(s));
  assert.match(s, /socket\.on\("unread_reset", onUnreadReset\)/);
  assert.match(s, /socket\.io\.on\("reconnect", onReconnect\)/);
  assert.match(s, /Conversations unavailable/);
  assert.match(s, /aria-label="Loading conversations"/);
  assert.match(s, /aria-pressed=\{active\}/);
  assert.ok(!/[Ss]tarred|[Pp]inned|[Aa]rchived/.test(s.replace(/^\/\/.*$/gm, "")), "no controls without stored state");
  assert.ok(!/QA Client|example\.invalid|lorem/i.test(s), "no hardcoded conversations");
});

test("inbox polish: honest 'New inquiries' status, teal header badge, readable narrow layout, alert below the header", () => {
  const s = src("components/dashboard/admin/chat/ChatMenu.tsx");
  assert.match(s, /useState<"loading" \| "ready" \| "failed">\("loading"\)/);
  assert.match(s, /projects === "failed" \? "Projects couldn't be loaded, so new inquiries can't be identified right now\." : "Checking projects…"/, "failure text only after a real failure");
  assert.match(s, /<Badge count=\{unreadTotal\} overflowCount=\{99\} style=\{\{ backgroundColor: BRAND \}\}/);
  assert.match(s, /placeholder="Name, email or message"/);
  assert.match(s, /grid grid-cols-2 gap-1\.5" role="group" aria-label="Filter conversations"/);
  assert.match(src("app/dashboard/admin/chat/page.tsx"), /chat-content-empty flex min-h-0 flex-1 items-center justify-center/);
  assert.match(src("app/providers.tsx"), /<App component=\{false\} notification=\{\{ top: 72 \}\}>/, "alerts open below the 64px header");
});
