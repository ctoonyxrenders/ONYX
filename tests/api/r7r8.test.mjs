// QA R7 + R8 (website): settings save feedback, chat reconnect/merge, message length cap, in-app
// alerts (badge, popup, optional chime), desktop notifications (opt-in, availability reasons,
// service worker link safety). Pure helpers are tested directly; wiring is checked in the source.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_MESSAGE_LENGTH, mergeMessages, toChatMessage } from "@/lib/chatMessages";
import { chatPath, fromAdminReceive, fromClientNotification, isViewingConversation, shouldAlert } from "@/lib/chatAlerts";
import { pushAvailability, urlBase64ToUint8Array } from "@/lib/pushNotifications";
import { getSoundEnabled } from "@/lib/notificationPrefs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const ID = (n) => String(n).padStart(24, "a");

test("message length cap matches the server (5,000)", () => {
  assert.equal(MAX_MESSAGE_LENGTH, 5000);
  const backend = path.resolve(ROOT, "../Onyxrender-admin-dashboard-main/src/sockets/chat.socket.js");
  if (fs.existsSync(backend)) assert.match(fs.readFileSync(backend, "utf8"), /const MAX_MESSAGE_LENGTH = 5000;/);
  for (const f of ["src/app/dashboard/client/chat/page.tsx", "src/components/dashboard/admin/chat/Conversation.tsx"]) {
    assert.match(src(f), /maxLength=\{MAX_MESSAGE_LENGTH\}/, f);
  }
});

test("reconnect catch-up merges missed messages once, in time order", () => {
  const a = { _id: "1", createdAt: "2026-10-24T10:00:00Z" };
  const b = { _id: "2", createdAt: "2026-10-24T10:01:00Z" };
  const c = { _id: "3", createdAt: "2026-10-24T10:02:00Z" };
  const now = [a, c];
  assert.equal(mergeMessages(now, [a, c]), now, "nothing new → same list");
  assert.deepEqual(mergeMessages(now, [c, b, b]).map((m) => m._id), ["1", "2", "3"]);
  const m = toChatMessage({ _id: "x", conversationId: "c", senderId: { _id: "s", name: "N", profilePic: "", role: "client" }, type: "text", content: "hi", fileUrl: "", metadata: { text: "hi" }, createdAt: "t" });
  assert.equal(m.senderId, "s");
  assert.deepEqual(m.senderInfo, { name: "N", profilePic: "", role: "client" });
  for (const f of ["src/app/dashboard/client/chat/page.tsx", "src/components/dashboard/admin/chat/Conversation.tsx"]) {
    const s = src(f);
    assert.match(s, /useChatReconnect\(socket, (conversationId|id), catchUp, showSocketError\);/, f);
    assert.match(s, /mergeMessages\(prev, res\.data!\.messages\.map\(toChatMessage\)\)/, f);
  }
  const hook = src("src/hooks/useChatReconnect.ts");
  assert.match(hook, /socket\.io\.on\("reconnect", onReconnect\)/);
  assert.match(hook, /socket\.emit\("join_conversation", \{ conversationId \}\)/);
  assert.match(hook, /socket\.on\("error_message", onError\)/);
});

test("client alerts: only valid notifications; previews capped", () => {
  assert.deepEqual(fromClientNotification({ messageId: ID(1), conversationId: ID(2), preview: "Renders ready", from: "Onyx Renders" }), { messageId: ID(1), conversationId: ID(2), title: "New message from Onyx Renders", preview: "Renders ready" });
  for (const bad of [null, "x", { messageId: "1", conversationId: ID(2) }, { messageId: ID(1), conversationId: { $ne: 1 } }]) assert.equal(fromClientNotification(bad), null);
  assert.equal(fromClientNotification({ messageId: ID(1), conversationId: ID(2), preview: "x".repeat(500) }).preview.length, 120);
});

test("admin alerts: only messages from clients", () => {
  const msg = (role, extra = {}) => ({ _id: ID(1), conversationId: ID(2), type: "text", content: "  Hello\nthere ", senderInfo: { role, name: "QA Client Beta" }, ...extra });
  assert.deepEqual(fromAdminReceive(msg("client")), { messageId: ID(1), conversationId: ID(2), title: "New message from QA Client Beta", preview: "Hello there" });
  assert.equal(fromAdminReceive(msg("admin")), null, "the studio's own messages are not alerts");
  assert.equal(fromAdminReceive(msg("client", { type: "image", content: "" })).preview, "Sent an image");
  assert.equal(fromAdminReceive({}), null);
});

test("no alert for the conversation already open, hidden tabs, or a duplicate delivery", () => {
  assert.equal(isViewingConversation("client", "/dashboard/client/chat/", ID(2)), true);
  assert.equal(isViewingConversation("client", "/dashboard/client/projects/", ID(2)), false);
  assert.equal(isViewingConversation("admin", `/dashboard/admin/chat/${ID(2)}/`, ID(2)), true);
  assert.equal(isViewingConversation("admin", `/dashboard/admin/chat/${ID(3)}/`, ID(2)), false);
  assert.equal(shouldAlert({ visible: true, viewing: false, alreadySeen: false }), true);
  assert.equal(shouldAlert({ visible: false, viewing: false, alreadySeen: false }), false, "only the visible tab alerts");
  assert.equal(shouldAlert({ visible: true, viewing: true, alreadySeen: false }), false);
  assert.equal(shouldAlert({ visible: true, viewing: false, alreadySeen: true }), false);
  assert.equal(chatPath("client", ID(2)), "/dashboard/client/chat/");
  assert.equal(chatPath("admin", ID(2)), `/dashboard/admin/chat/${ID(2)}/`);
});

test("dashboard shell: badge on Chat, alerts for both roles, push turned off on logout", () => {
  const s = src("src/components/dashboard/DashboardShell.tsx");
  assert.match(s, /const unread = useChatNotifications\(area, !loading && isAuthenticated && user\?\.role === area\);/);
  assert.match(s, /items=\{menuItems\}/);
  assert.match(s, /<Badge count=\{unread\}/);
  // Phase 4: this device's push address also goes with the logout (server removes just this device)
  assert.match(s, /await Promise\.race\(\[turnPushOff\(\)\.catch\(\(\) => \{\}\), new Promise\(\(r\) => setTimeout\(r, 3000\)\)\]\);\s*const res = await logoutUser\(endpoint\);/);
  const hook = src("src/hooks/useChatNotifications.ts");
  for (const ev of ["chat_notification", "receive_message", "unread_reset"]) assert.match(hook, new RegExp(`socket\\.on\\("${ev}"`));
  assert.match(hook, /if \(getSoundEnabled\(\)\) playChime\(\);/);
  assert.match(hook, /document\.visibilityState === "visible"/);
});

test("desktop notifications: every unavailable state has a reason; keys decode", () => {
  const env = { hasServiceWorker: true, hasPushManager: true, hasNotification: true, isSecureContext: true, permission: "default" };
  assert.deepEqual(pushAvailability(env, true), { ok: true });
  assert.equal(pushAvailability({ ...env, hasPushManager: false }, true).reason, "unsupported");
  assert.equal(pushAvailability({ ...env, isSecureContext: false }, true).reason, "insecure");
  assert.equal(pushAvailability(env, false).reason, "server-off");
  assert.equal(pushAvailability({ ...env, permission: "denied" }, true).reason, "blocked");
  const key = urlBase64ToUint8Array("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4");
  assert.equal(key.length, 65);
  assert.equal(key[0], 4);
  assert.equal(getSoundEnabled(), false, "no storage → off, no throw");
});

test("service worker: generic text only, links limited to this site's dashboards", () => {
  const sw = src("public/push-sw.js");
  const safeUrl = new Function(`${/const safeUrl = [^;]+;/.exec(sw)[0]}; const FALLBACK = { url: "/dashboard/" }; return safeUrl;`)();
  assert.equal(safeUrl("/dashboard/client/chat/"), "/dashboard/client/chat/");
  for (const bad of ["https://evil.example/", "//evil.example/x", "/dashboard/../admin", "javascript:alert(1)", "/other/", 42]) assert.equal(safeUrl(bad), "/dashboard/", String(bad));
  assert.match(sw, /self\.registration\.showNotification\(title, \{/);
  assert.ok(!/fetch\(/.test(sw), "the worker makes no requests");
});

test("settings: save shows the outcome and leaves edit mode; failure shows the reason; never stuck loading", () => {
  const c = src("src/app/dashboard/client/setting/page.tsx");
  assert.match(c, /setIsEditing\(false\);\s*toast\.success\("Profile updated"\);/);
  assert.match(c, /toast\.error\(res\.message \|\| "Could not save your profile\. Please try again\."\);/);
  assert.match(c, /\} finally \{\s*setLoading\(false\);\s*\}/);
  const a = src("src/app/dashboard/admin/setting/page.tsx");
  assert.match(a, /const res = await updateAdminProfileApi\(editData\);\s*if \(!res\.success\) \{\s*toast\.error/);
  for (const f of ["src/app/dashboard/client/setting/page.tsx", "src/app/dashboard/admin/setting/page.tsx"]) assert.match(src(f), /<NotificationSettings \/>/, f);
});
