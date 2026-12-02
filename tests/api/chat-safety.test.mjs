// Phase 5C-1 — chat safety notice + recipient warnings (presentation). The server decides who sees
// what; the browser only renders an allowlisted { severity, topics } shape.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SAFETY_NOTICE, SAFETY_WARNING_EVENT, sanitizeSafetyWarning, safetyWarningCopy, parseSafetyWarningEvent, applySafetyWarning } from "@/lib/chatSafety";
import { toChatMessage, mergeMessages } from "@/lib/chatMessages";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const MID = "6ae991a7aa8156ba22c2b693";

test("notice: concise, points to invoices, never claims messages or files are verified", () => {
  assert.match(SAFETY_NOTICE, /never ask for your password or a one-time code/);
  assert.match(SAFETY_NOTICE, /invoices in your dashboard/);
  assert.ok(!/verified|scanned|checked|safe to open|guarantee/i.test(SAFETY_NOTICE));
  assert.ok(SAFETY_NOTICE.length < 200);
});

test("warning copy: understandable, non-alarming, honest that it can be wrong; no scores or rule names", () => {
  const high = safetyWarningCopy({ severity: "warning", topics: ["external_payment"] });
  assert.equal(high.label, "Possible scam", "compact flag text (high)");
  assert.deepEqual(high.points, ["It asks for payment outside Onyx Renders invoices."]);
  assert.match(high.note, /can be wrong/);
  const medium = safetyWarningCopy({ severity: "caution", topics: ["credential_request", "unsafe_link"] });
  assert.equal(medium.label, "Be careful", "compact flag text (medium)");
  assert.equal(medium.points.length, 2);
  for (const c of [high, medium]) assert.ok(!/score|PAY_|CREDENTIAL|rule|level|high|medium/i.test(JSON.stringify(c)), JSON.stringify(c));
  for (const topic of ["credential_request", "external_payment", "payment_details", "fee_or_refund", "impersonation", "unsafe_link", "general"]) assert.equal(safetyWarningCopy({ severity: "caution", topics: [topic] }).points.length, 1, topic);
});

test("sanitising: anything unexpected renders nothing (spoofed / malformed / unknown topics / raw scores)", () => {
  for (const bad of [null, undefined, "warning", 7, {}, { severity: "high", topics: ["external_payment"] }, { severity: "warning" }, { severity: "warning", topics: "external_payment" }, { severity: "warning", topics: ["<img onerror=x>"] }, { severity: "caution", topics: [] }, { level: "high", score: 7, reasons: ["PAY_OFF_PLATFORM"] }]) {
    assert.equal(sanitizeSafetyWarning(bad), null, JSON.stringify(bad));
    assert.equal(safetyWarningCopy(bad), null);
  }
  assert.deepEqual(sanitizeSafetyWarning({ severity: "warning", topics: ["external_payment", "x", "external_payment", "unsafe_link", "general", "impersonation", "payment_details"], score: 7 }), { severity: "warning", topics: ["external_payment", "unsafe_link", "general", "impersonation"] }, "known, unique, ≤ 4; extra fields dropped");
});

test("live event: parsed strictly; applied only to a message already on screen (never adds one)", () => {
  assert.equal(SAFETY_WARNING_EVENT, "message_safety_warning");
  const ev = parseSafetyWarningEvent({ conversationId: "c1", messageId: MID, safetyWarning: { severity: "warning", topics: ["external_payment"] }, extra: "x" });
  assert.deepEqual(ev, { conversationId: "c1", messageId: MID, safetyWarning: { severity: "warning", topics: ["external_payment"] } });
  for (const bad of [null, { conversationId: "c1", messageId: "not-an-id", safetyWarning: ev.safetyWarning }, { messageId: MID, safetyWarning: ev.safetyWarning }, { conversationId: "c1", messageId: MID, safetyWarning: { severity: "x" } }]) assert.equal(parseSafetyWarningEvent(bad), null);
  const list = [{ _id: "a" }, { _id: MID }];
  const next = applySafetyWarning(list, MID, ev.safetyWarning);
  assert.deepEqual(next[1].safetyWarning, ev.safetyWarning);
  assert.equal(next[0], list[0], "others untouched");
  assert.equal(applySafetyWarning(list, "6ae991a7aa8156ba22c2b694", ev.safetyWarning), list, "unknown message → unchanged, nothing added");
});

test("history normaliser: passes only a sanitised warning; messages without one are unchanged; merge keeps it", () => {
  const base = { _id: MID, conversationId: "c1", senderId: { _id: "u1", name: "Delta", role: "client" }, type: "text", content: "x", createdAt: "2026-11-03T08:00:00Z" };
  assert.equal(toChatMessage(base).safetyWarning, undefined);
  assert.deepEqual(toChatMessage({ ...base, safetyWarning: { severity: "caution", topics: ["unsafe_link"] } }).safetyWarning, { severity: "caution", topics: ["unsafe_link"] });
  assert.equal(toChatMessage({ ...base, safetyWarning: { severity: "evil", topics: ["x"] } }).safetyWarning, undefined);
  assert.ok(!("safety" in toChatMessage({ ...base, safety: { level: "high", score: 7 } })), "a raw score is never carried into the page");
  const merged = mergeMessages([], [toChatMessage({ ...base, safetyWarning: { severity: "warning", topics: ["general"] } })]);
  assert.equal(merged[0].safetyWarning.severity, "warning", "reconnect / older pages keep it");
});

test("both chat views: notice only when the server enables it; warning above the message; live event wired and cleaned up", () => {
  for (const [file, setter, idVar] of [["app/dashboard/client/chat/page.tsx", "setMessages", "conversationId"], ["components/dashboard/admin/chat/Conversation.tsx", "setMsgList", "id"]]) {
    const s = src(file);
    assert.match(s, /const \[safetyNotice, setSafetyNotice\] = useState\(false\)/, `${file}: off until the server says so`);
    assert.match(s, /setSafetyNotice\(\(res\.data as \{ safetyNotice\?: unknown \}\)\.safetyNotice === true\)/);
    assert.match(s, /\{safetyNotice && <ChatSafetyNotice \/>\}/);
    // compact flag ABOVE the message box; the message box itself contains only the message
    assert.match(s, /<MessageSafetyWarning warning=\{msg\.safetyWarning\} \/>\s*(?:\{\/\* Message content \*\/\}\s*)?<div\s+style=\{\{\s*padding: "8px 12px",\s*borderRadius: 8,\s*position: "relative",\s*transition: "box-shadow 0\.2s ease",\s*\}\}\s*>\s*\{getMsgType\(msg\)\}/);
    assert.equal((s.match(/<MessageSafetyWarning /g) || []).length, 1, `${file}: one flag per message`);
    assert.match(s, /socket\.on\(SAFETY_WARNING_EVENT, handleSafetyWarning\)/);
    assert.match(s, /socket\.off\(SAFETY_WARNING_EVENT, handleSafetyWarning\)/);
    assert.ok(s.includes(`if (!w || w.conversationId !== ${idVar}) return;`), `${file}: only this conversation`);
    assert.ok(s.includes(`${setter}((prev) => applySafetyWarning(prev, w.messageId, w.safetyWarning));`));
    assert.ok(!/\.safety\b(?!Warning|Notice)/.test(s.replace(/msg\.safetyWarning/g, "")), `${file}: never reads raw safety data`);
  }
  const comp = src("components/dashboard/shared/ChatSafety.tsx");
  assert.match(comp, /safetyWarningCopy\(warning\)/);
  assert.match(comp, /if \(!copy \|\| !warning\) return null;/);
  assert.ok(!/dangerouslySetInnerHTML/.test(comp));
});

test("compact design: a small flag (icon + text) with an accessible 'Why?' disclosure; the big alert is gone", () => {
  const comp = src("components/dashboard/shared/ChatSafety.tsx");
  const warn = comp.slice(comp.indexOf("export function MessageSafetyWarning"));
  assert.ok(!/<Alert/.test(warn), "no full-width alert for message warnings (the notice keeps its Alert)");
  assert.match(comp, /export function ChatSafetyNotice\(\) \{\s*return <Alert type="info"/, "the standing notice is unchanged");
  assert.match(warn, /rounded-full border px-2 py-0\.5 text-xs/, "small pill");
  assert.match(warn, /\{high \? <WarningFilled aria-hidden="true" \/> : <ExclamationCircleFilled aria-hidden="true" \/>\}/, "an icon, decorative for screen readers");
  assert.match(warn, /<span className="font-semibold">\{copy\.label\}<\/span>/, "text, not colour alone");
  assert.match(warn, /<button\s+type="button"[\s\S]*?aria-expanded=\{open\}\s+aria-controls=\{panelId\}/, "keyboard-operable disclosure");
  assert.match(warn, /focus-visible:ring-2/, "visible keyboard focus");
  assert.match(warn, /\{open \? "Hide" : "Why\?"\}/);
  assert.match(warn, /<div id=\{panelId\} hidden=\{!open\}/, "explanation collapsed by default; the flag stays visible");
  assert.match(warn, /copy\.points\.map/);
  assert.match(warn, /\{copy\.note\}/);
  for (const c of ["text-red-700", "dark:text-red-300", "text-amber-800", "dark:text-amber-200", "dark:bg-gray-900"]) assert.ok(warn.includes(c), `colour token ${c} (incl. dark mode)`);
  assert.match(warn, /max-w-full flex-wrap/, "wraps on narrow phones");
  assert.match(warn, /const \[open, setOpen\] = useState\(false\);\s*const panelId = useId\(\);\s*const copy = safetyWarningCopy\(warning\);\s*if \(!copy \|\| !warning\) return null;/, "hooks before the early return");
});
