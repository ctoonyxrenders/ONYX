// Phase 5C-4 — Studio payment-details confirmation / credential-request block (presentation and
// wiring). The server decides and enforces; the page only validates its reply and shows a dialog.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseStudioGuard, GUARD_TEXT } from "@/lib/studioMessageGuard";
import { sanitizeSafetyWarning, safetyWarningCopy, PAYMENT_NOTICE_POINTS } from "@/lib/chatSafety";
import { dropLocal } from "@/lib/chatDelivery";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const TOKEN = `1800000000000.${"a".repeat(64)}`;

test("guard reply: strictly validated; a credential refusal never carries a token", () => {
  assert.deepEqual(parseStudioGuard({ kind: "payment_details", topics: ["payment_details", "x", "external_payment"], token: TOKEN }), { kind: "payment_details", topics: ["payment_details", "external_payment"], token: TOKEN });
  assert.deepEqual(parseStudioGuard({ kind: "payment_details", topics: [], token: TOKEN }).topics, ["payment_details"]);
  assert.deepEqual(parseStudioGuard({ kind: "credential_request", token: TOKEN }), { kind: "credential_request" }, "no token kept");
  for (const bad of [null, "x", {}, { kind: "payment_details" }, { kind: "payment_details", token: "abc" }, { kind: "payment_details", token: `${TOKEN}0` }, { kind: "other", token: TOKEN }]) assert.equal(parseStudioGuard(bad), null, JSON.stringify(bad));
});

test("dialog wording: payment = confirm or edit; credential = edit only, never a send option", () => {
  assert.equal(GUARD_TEXT.payment.title, "Payment details in this message");
  assert.match(GUARD_TEXT.payment.lead, /only with the Pay button on their Onyx Renders invoices/);
  assert.equal(GUARD_TEXT.payment.why(["payment_details", "external_payment"]), "This message contains bank, card or payment details and asks the client to pay outside the invoice.");
  assert.match(GUARD_TEXT.payment.after, /client will see a "Payment details" warning/);
  assert.match(GUARD_TEXT.payment.compromised, /someone may be using the studio account/);
  assert.deepEqual([GUARD_TEXT.payment.edit, GUARD_TEXT.payment.send], ["Edit message", "Send anyway"]);
  assert.equal(GUARD_TEXT.credential.title, "This message can't be sent");
  assert.match(GUARD_TEXT.credential.lead, /never asks clients for passwords, one-time codes or verification codes/);
  assert.ok(!("send" in GUARD_TEXT.credential), "no send option exists for credential requests");
});

test("client notice: \"Payment details\" only for the server's exact notice; spoofed values ignored", () => {
  const w = sanitizeSafetyWarning({ severity: "caution", topics: ["payment_details"], notice: "payment_details" });
  assert.deepEqual(w, { severity: "caution", topics: ["payment_details"], notice: "payment_details" });
  const copy = safetyWarningCopy(w);
  assert.equal(copy.label, "Payment details");
  assert.deepEqual(copy.points.slice(0, 2), PAYMENT_NOTICE_POINTS);
  assert.match(copy.points[0], /pay only with the Pay button on your invoices/);
  assert.match(copy.points[1], /Don't pay to an account sent in chat/);
  assert.equal(safetyWarningCopy({ severity: "warning", topics: ["payment_details", "external_payment"], notice: "payment_details" }).label, "Possible scam", "a high score keeps the strongest label");
  assert.equal(sanitizeSafetyWarning({ severity: "caution", topics: ["general"], notice: "<b>x</b>" }).notice, undefined);
  assert.equal(safetyWarningCopy({ severity: "caution", topics: ["unsafe_link"] }).label, "Be careful", "ordinary warnings unchanged");
});

test("drafts: only a never-acknowledged local message can be dropped; server messages never are", () => {
  const list = [
    { _id: "tmp-1", tempId: "tmp-1", localState: "failed" },
    { _id: "6ae9e372c4cc3a0f9dcd57d3", tempId: "tmp-2", localState: "failed" },
    { _id: "6ae9e372c4cc3a0f9dcd57d4" },
  ];
  assert.deepEqual(dropLocal(list, "tmp-1").map((m) => m._id), ["6ae9e372c4cc3a0f9dcd57d3", "6ae9e372c4cc3a0f9dcd57d4"]);
  assert.equal(dropLocal(list, "tmp-2").length, 3, "a stored message stays");
  assert.equal(dropLocal(list, "nope").length, 3);
});

test("component: Edit is the default (focused; Esc / × = edit); Send anyway only for payment details; no HTML injection", () => {
  const c = src("components/dashboard/admin/chat/StudioMessageGuard.tsx");
  assert.match(c, /<Button key="edit" type="primary" autoFocus onClick=\{onEdit\}>/);
  assert.match(c, /onCancel=\{onEdit\}/);
  assert.match(c, /if \(confirmable\) \{\s*footer\.push\(\s*<Button key="send" danger onClick=\{\(\) => onSendAnyway\(confirmable\.token\)\}>/, "send only for confirmable kinds (payment details, risky link) — never for credential requests");
  assert.ok(!/dangerouslySetInnerHTML|fetch\(|XMLHttpRequest/.test(c));
});

test("wiring: Studio chat only; the hook resends with the server token or returns the draft; the client chat is untouched", () => {
  const hook = src("hooks/useChatDelivery.ts");
  assert.match(hook, /const guard = parseStudioGuard\(res\.guard\);\s*if \(guard && onGuard\) onGuard\(/);
  assert.match(hook, /emitSend\(\{ \.\.\.payload, confirmToken: token \}\)/);
  assert.match(hook, /setMessages\(\(prev\) => dropLocal\(prev, tempId\)\)/);
  const studio = src("components/dashboard/admin/chat/Conversation.tsx");
  assert.match(studio, /onGuard: setGuardPrompt/);
  assert.match(studio, /<StudioMessageGuard prompt=\{guardPrompt\} onEdit=\{guardEdit\} onSendAnyway=\{guardSendAnyway\} \/>/);
  assert.match(studio, /delivery\.discardLocal\(p\.tempId\)/);
  assert.match(studio, /delivery\.confirmSend\(p\.tempId, token\)/);
  const client = src("app/dashboard/client/chat/page.tsx");
  assert.ok(!/StudioMessageGuard|onGuard|confirmSend/.test(client), "clients are never guarded");
  for (const f of ["components/dashboard/shared/ChatLinks.tsx", "lib/externalLinks.ts"]) assert.ok(!/studioMessageGuard|StudioMessageGuard|confirmToken/.test(src(f)), `${f}: link confirmation stays separate`);
});

test("5C-4.1: risky-link guard reply and dialog (confirmable, like payment details)", () => {
  assert.deepEqual(parseStudioGuard({ kind: "risky_link", topics: ["unsafe_link", "x"], token: TOKEN }), { kind: "risky_link", topics: ["unsafe_link"], token: TOKEN });
  assert.equal(parseStudioGuard({ kind: "risky_link", token: "bad" }), null);
  assert.equal(GUARD_TEXT.link.title, "Check the link in this message");
  assert.match(GUARD_TEXT.link.after, /client will see a "Be careful" warning/);
  assert.deepEqual([GUARD_TEXT.link.edit, GUARD_TEXT.link.send], ["Edit message", "Send anyway"]);
  const c = src("components/dashboard/admin/chat/StudioMessageGuard.tsx");
  assert.match(c, /g\.kind === "payment_details" \|\| g\.kind === "risky_link"/, "both confirmable kinds get Send anyway");
});
