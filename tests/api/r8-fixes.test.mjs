// QA R8-1 / R8-2 (website): chat pages leave the conversation room when the chat closes; the admin
// conversation list never overrides a direct link, never opens a chat on its own, and never joins
// (marks read) a conversation itself — only the conversation page on screen does.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { conversationIdFromPath } from "@/lib/chatAlerts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const BETA = "6ad9fd6a4bccb04401d0bc54";

test("the selected conversation comes only from the URL", () => {
  assert.equal(conversationIdFromPath(`/dashboard/admin/chat/${BETA}`), BETA);
  assert.equal(conversationIdFromPath(`/dashboard/admin/chat/${BETA}/`), BETA);
  for (const p of ["/dashboard/admin/chat", "/dashboard/admin/chat/", "/dashboard/admin/projects/", `/dashboard/admin/chat/${BETA}/extra`, "/dashboard/admin/chat/not-an-id", null, ""]) {
    assert.equal(conversationIdFromPath(p), null, String(p));
  }
});

test("R8-2: the conversation list never navigates by itself and never joins/marks read", () => {
  const s = src("components/dashboard/admin/chat/ChatMenu.tsx");
  assert.ok(!/router\.(push|replace)\(`\/dashboard\/admin\/chat\/\$\{newConversations\[0\]/.test(s), "no jump to the newest conversation");
  assert.equal((s.match(/router\.(push|replace)\(/g) || []).length, 1, "only a click opens a conversation");
  assert.match(s, /const openChat = useCallback\(\s*\(conversationId: string\) => \{[\s\S]*?router\.push\(`\/dashboard\/admin\/chat\/\$\{conversationId\}`\);/);
  assert.ok(!/emit\("join_conversation"/.test(s), "the list never joins a conversation");
  assert.ok(!/emit\("reset_unread"/.test(s), "no unhandled reset_unread event");
  assert.match(s, /const currentConversationId = conversationIdFromPath\(pathname\) \|\| "";/);
  assert.match(src("app/dashboard/admin/chat/page.tsx"), /Select a conversation/, "the chat index waits for a choice");
});

test("R8-1: both chat pages join on open and leave on close, in their own effect", () => {
  const client = src("app/dashboard/client/chat/page.tsx");
  assert.match(client, /socket\.emit\("join_conversation", \{ conversationId \}\);\s*return \(\) => \{\s*socket\.emit\("leave_conversation", \{ conversationId \}\);\s*\};\s*\}, \[conversationId, socket\]\);/);
  assert.equal((client.match(/emit\("join_conversation"/g) || []).length, 1, "one join per open chat");
  const admin = src("components/dashboard/admin/chat/Conversation.tsx");
  assert.match(admin, /socket\.emit\("join_conversation", \{ conversationId: id \}\);\s*return \(\) => \{\s*socket\.emit\("leave_conversation", \{ conversationId: id \}\);\s*\};\s*\}, \[socket, id\]\);/);
  assert.equal((admin.match(/emit\("join_conversation"/g) || []).length, 1);
  // a reconnect re-joins only while the chat page is mounted (the hook unsubscribes on unmount)
  assert.match(src("hooks/useChatReconnect.ts"), /return \(\) => \{\s*socket\.io\.off\("reconnect", onReconnect\);/);
});

test("the backend handles leave_conversation without database work and cancels pending joins", (t) => {
  const backend = path.resolve(ROOT, "../Onyxrender-admin-dashboard-main/src/sockets/chat.socket.js");
  if (!fs.existsSync(backend)) return t.skip("backend repo not alongside");
  const s = fs.readFileSync(backend, "utf8");
  const leave = s.slice(s.indexOf('safeHandler(socket, "leave_conversation"'), s.indexOf("// --- Handle sending a message ---"));
  assert.ok(leave.length > 0);
  assert.ok(!/Conversation\.|findBy|update/.test(leave), "leaving never touches the database");
  assert.match(leave, /arrivalOf\(socket, payload, conversationId\);/);
  assert.match(s, /if \(!stillWanted\(conversationId, v\)\) return;/);
  // R8-3: joins/leaves are numbered on arrival and each socket's session checks run in order
  const idx = fs.readFileSync(path.resolve(ROOT, "../Onyxrender-admin-dashboard-main/src/sockets/index.js"), "utf8");
  assert.match(idx, /socket\.use\(orderedSessionCheck\(socket, authenticateSocket\)\);/);
});
