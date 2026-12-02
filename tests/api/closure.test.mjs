// QA closure (website): collapsed chat invoice cards show number, amount, currency and current
// status; deleted/unknown records (404) show a calm note instead of an error; the project edit
// form is only filled while its modal is open (no antd "useForm not connected" warning).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CARD_STATUS, invoiceCardSummary } from "@/lib/invoiceCard";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("card summary: number, formatted amount, currency and status from the current invoice", () => {
  const ok = (data) => invoiceCardSummary({ success: true, statusCode: 200, data }, "INV-10005");
  assert.deepEqual(ok({ invoiceNumber: "INV-10005", amount: 100, currency: "gbp", status: "paid" }), { kind: "ready", number: "INV-10005", amount: "£ 100.00", currency: "GBP", status: "paid", projectDeleted: false, paymentState: null });
  assert.deepEqual(ok({ invoiceNumber: "INV-10002", amount: 9999999.99, currency: "AED", status: "unpaid" }), { kind: "ready", number: "INV-10002", amount: "AED 9,999,999.99", currency: "AED", status: "unpaid", projectDeleted: false, paymentState: null });
  assert.equal(ok({ amount: 18000, currency: "SGD", status: "unpaid" }).amount, "S$ 18,000.00");
  assert.equal(ok({ amount: 1, currency: "USD", status: "paid" }).number, "INV-10005", "falls back to the number stored with the card");
  assert.equal(ok({ amount: 1, currency: "USD", status: "paid", isDeleted: true }).status, "deleted", "admin view of a deleted invoice");
  const archived = ok({ amount: 100, currency: "GBP", status: "paid", projectId: { isDeleted: true } });
  assert.equal(archived.status, "paid", "a paid invoice of a deleted project still shows Paid (money received)");
  assert.equal(archived.projectDeleted, true);
  assert.deepEqual(CARD_STATUS.paid, { label: "Paid", color: "green" });
});

test("card summary: 404 → gone (no longer available); 403 / failures → unavailable", () => {
  assert.equal(invoiceCardSummary({ success: false, statusCode: 404, data: null }, "INV-1").kind, "gone");
  assert.equal(invoiceCardSummary({ success: false, statusCode: 403, data: null }, "INV-1").kind, "unavailable");
  assert.equal(invoiceCardSummary({ success: false, statusCode: 500, data: null }, null).kind, "unavailable");
});

test("collapsed invoice card shows number, amount, currency and status; one lookup per invoice; 4xx not logged", () => {
  const s = src("components/dashboard/admin/chat/RenderInvoiceCard.tsx");
  assert.match(s, /Invoice\{summary\.number \? ` \$\{summary\.number\}` : ""\}/);
  assert.match(s, /\{summary\.amount\}<\/span>/);
  assert.match(s, /\{summary\.currency\}<\/span>/);
  assert.match(s, /<Tag color=\{status\.color\}/);
  assert.match(s, /summary\.projectDeleted && <Tag className="m-0">Project deleted<\/Tag>/);
  assert.match(s, /This invoice is no longer available\./);
  assert.match(s, /const summaries = new Map<string, Promise<InvoiceCardSummary>>\(\);/);
  assert.match(s, /if \(!res\.success && !\(res\.statusCode >= 400 && res\.statusCode < 500\)\) console\.error/);
  assert.match(s, /style=\{\{ maxWidth: 420 \}\}/);
  assert.match(s, /className="w-full rounded-xl/, "full width on phones, capped on desktop");
  assert.match(src("types/api.d.ts"), /interface InvoiceContentMessage \{\s*_id: string;\s*invoiceNumber\?: string;\s*projectName\?: string;/);
});

test("project card: a deleted project (404) shows a note, not an error", () => {
  const s = src("components/dashboard/admin/chat/RenderProjectCard.tsx");
  assert.match(s, /setGone\(res\.statusCode === 404\)/);
  assert.match(s, /This project is no longer available\./);
});

test("project edit form is filled only while its modal is open (the useForm warning's root cause)", () => {
  const s = src("components/dashboard/admin/ViewEditProjectModal.tsx");
  assert.match(s, /if \(project && visible\) \{/);
  assert.match(s, /\}, \[project, visible, form\]\);/);
});
