// Client Change #2 · Phase 3 — delivery states only from server confirmations, no duplicates when
// the server's copy arrives (ack, live echo or reconnect catch-up), statuses only move forward,
// and both chat pages wired the same way (acknowledged sends, one-send lock, receipts, typing).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyReadReceipt, applyStatus, deliveryState, markLocal, newTempId, reconcile, STATUS_TEXT } from "@/lib/chatDelivery";
import { mergeMessages } from "@/lib/chatMessages";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const NONE = { adminLastSeen: null, clientLastSeen: null };
const local = (tempId, createdAt = "2026-10-31T10:00:00Z") => ({ _id: tempId, tempId, createdAt, localState: "sending", content: "hi" });
const stored = (id, tempId, createdAt = "2026-10-31T10:00:01Z", status = "sent") => ({ _id: id, tempId, createdAt, status, content: "hi", metadata: { clientTempId: tempId } });

test("states come only from the server: sending → sent → delivered → read", () => {
  assert.equal(deliveryState(local("t1"), "client", NONE), "sending");
  assert.equal(deliveryState({ ...local("t1"), localState: "failed" }, "client", NONE), "failed");
  const m = stored("m1", "t1");
  assert.equal(deliveryState(m, "client", NONE), "sent");
  assert.equal(deliveryState({ ...m, status: "delivered" }, "client", NONE), "delivered");
  assert.equal(deliveryState(m, "client", { adminLastSeen: "2026-10-31T10:00:05Z", clientLastSeen: null }), "read", "the studio viewed it after it was sent");
  assert.equal(deliveryState(m, "client", { adminLastSeen: "2026-10-31T09:00:00Z", clientLastSeen: "2026-10-31T11:00:00Z" }), "sent", "my own last-seen never makes my message read");
  assert.equal(deliveryState(m, "admin", { adminLastSeen: null, clientLastSeen: "2026-10-31T10:00:05Z" }), "read");
  assert.deepEqual(Object.values(STATUS_TEXT), ["Sending…", "Not sent", "Sent", "Delivered", "Read"]);
  const t = newTempId();
  assert.ok(t.length <= 64 && t !== newTempId());
});

test("never a duplicate: ack, live echo and catch-up all replace the local copy", () => {
  let list = [stored("m0", "t0", "2026-10-31T09:59:00Z"), local("t1")];
  list = reconcile(list, stored("m1", "t1")); // ack
  assert.deepEqual(list.map((m) => m._id), ["m0", "m1"]);
  assert.equal(list[1].localState, undefined);
  list = reconcile(list, stored("m1", "t1")); // live echo of the same message
  assert.deepEqual(list.map((m) => m._id), ["m0", "m1"]);
  // reconnect: the local copy is still "sending", the catch-up brings the stored one
  const caught = mergeMessages([stored("m0", "t0", "2026-10-31T09:59:00Z"), local("t2")], [stored("m2", "t2")]);
  assert.deepEqual(caught.map((m) => m._id), ["m0", "m2"]);
  // a late timeout never turns a confirmed message into "Not sent"
  assert.equal(markLocal(list, "t1", "failed", "x")[1].localState, undefined);
  assert.equal(markLocal([local("t3")], "t3", "failed", "No confirmation")[0].localState, "failed");
});

test("statuses and read times only move forward", () => {
  const list = [stored("m1", "t1", undefined, "delivered")];
  assert.equal(applyStatus(list, "m1", "sent")[0].status, "delivered");
  assert.equal(applyStatus([stored("m1", "t1")], "m1", "delivered")[0].status, "delivered");
  let r = applyReadReceipt(NONE, "admin", "2026-10-31T10:00:00Z");
  r = applyReadReceipt(r, "admin", "2026-10-31T09:00:00Z");
  assert.equal(r.adminLastSeen, "2026-10-31T10:00:00Z");
  for (const [side, at] of [["evil", "2026-10-31T12:00:00Z"], ["client", "not-a-date"], ["client", 5]]) assert.deepEqual(applyReadReceipt(r, side, at), r);
});

test("both chat pages: acknowledged sends, one-send lock, receipts, Retry, typing via the shared hook", () => {
  for (const [file, side] of [["app/dashboard/client/chat/page.tsx", "client"], ["components/dashboard/admin/chat/Conversation.tsx", "admin"]]) {
    const s = src(file);
    assert.match(s, /useChatDelivery<Message>\(/, file);
    assert.match(s, /if \(!delivery\.begin\(\)\) return; \/\/ a send is already starting/, `${file}: double-click lock`);
    assert.match(s, /delivery\.emitSend\(\{/, `${file}: acknowledged send`);
    assert.ok(!/socket\?\.emit\("send_message"/.test(s), `${file}: no unacknowledged send left`);
    assert.match(s, /localState: "sending"/);
    assert.match(s, new RegExp(`deliveryState\\(msg, "${side}", delivery\\.readState\\)`), `${file}: status from server data`);
    assert.match(s, /onRetry=\{msg\.tempId \? \(\) => delivery\.retry\(msg\.tempId!\) : undefined\}/);
    assert.match(s, /acceptHistoryReadState\(res\.data\.readState\)/);
    assert.match(s, /delivery\.onTypingInput\(/);
    assert.match(s, /delivery\.typingName && /);
    assert.ok(!/socket\.emit\("typing_start"/.test(s), `${file}: typing only through the hook`);
  }
  const hook = src("hooks/useChatDelivery.ts");
  assert.match(hook, /socket\.timeout\(ACK_TIMEOUT_MS\)\.emit\("send_message", payload/);
  assert.match(hook, /socket\.emit\("mark_read", \{ conversationId \}\)/);
  assert.match(hook, /setTimeout\(\(\) => \{\s*sending\.current = false;\s*\}, 300\);/, "lock held past the input re-render");
  assert.match(hook, /document\.visibilityState !== "visible"/, "read only while visible");
  assert.match(src("hooks/useChatNotifications.ts"), /socket\?\.emit\("message_delivered", \{ messageId: alert\.messageId \}\)/);
  assert.match(src("components/dashboard/DashboardShell.tsx"), /aria-label=\{label\} style=\{\{ backgroundColor: BRAND \}\}/, "teal sidebar badge");
});
