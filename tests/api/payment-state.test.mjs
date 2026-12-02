// Stripe refunds / disputes — what admins and clients see. The status stays "Paid" (money was
// received); a separate tag explains a refund, a dispute or a lost chargeback.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { paymentStateOf } from "@/lib/paymentState";
import { invoiceCardSummary } from "@/lib/invoiceCard";
import { formatMoney } from "@/lib/currency"; // the existing money format is reused

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("labels: refunded / partially refunded (exact amounts) / disputed / chargeback lost; nothing for a normal payment", () => {
  assert.equal(paymentStateOf({ status: "paid" }), null, "no payment record (admin-marked or older)");
  assert.equal(paymentStateOf({ status: "paid", payment: { state: "paid", amountMinor: 130075, currency: "GBP", refundedMinor: 0 } }), null);
  assert.deepEqual(paymentStateOf({ status: "paid", payment: { state: "refunded", amountMinor: 130075, currency: "GBP", refundedMinor: 130075 } }), { key: "refunded", label: "Refunded", detail: `${formatMoney(1300.75, "GBP")} refunded`, color: "purple" });
  const partial = paymentStateOf({ status: "paid", payment: { state: "partially_refunded", amountMinor: 130075, currency: "GBP", refundedMinor: 30000 } });
  assert.equal(partial.label, "Partially refunded");
  assert.equal(partial.detail, `${formatMoney(300, "GBP")} of ${formatMoney(1300.75, "GBP")} refunded`);
  assert.equal(paymentStateOf({ status: "paid", payment: { state: "disputed", amountMinor: 1000, currency: "USD", refundedMinor: 0 } }).label, "Disputed");
  assert.equal(paymentStateOf({ status: "paid", payment: { state: "chargeback_lost", amountMinor: 1000, currency: "USD", refundedMinor: 0 } }).label, "Chargeback lost");
  for (const bad of [null, {}, { status: "unpaid", payment: { state: "refunded" } }, { status: "paid", payment: { state: "<b>x</b>" } }]) assert.equal(paymentStateOf(bad), null, JSON.stringify(bad));
});

test("the chat invoice card summary carries the payment state; status stays Paid", () => {
  const s = invoiceCardSummary({ success: true, data: { invoiceNumber: "INV-1", amount: 1300.75, currency: "GBP", status: "paid", payment: { state: "refunded", amountMinor: 130075, currency: "GBP", refundedMinor: 130075 } } });
  assert.equal(s.status, "paid");
  assert.equal(s.paymentState.label, "Refunded");
  assert.equal(invoiceCardSummary({ success: true, data: { amount: 1, currency: "USD", status: "paid" } }).paymentState, null);
});

test("wired next to the existing Paid badge in the admin list, admin details, client list and chat card", () => {
  for (const f of ["components/dashboard/admin/InvoiceList.tsx", "components/dashboard/client/InvoiceList.tsx", "components/dashboard/admin/chat/RenderInvoiceCard.tsx"]) {
    assert.match(src(f), /<PaymentStateTag /, f);
  }
  assert.equal((src("components/dashboard/admin/InvoiceList.tsx").match(/<PaymentStateTag /g) || []).length, 2, "list + details");
  assert.match(src("components/dashboard/shared/PaymentStateTag.tsx"), /paymentStateOf\(invoice\)/);
  assert.ok(!/dangerouslySetInnerHTML/.test(src("components/dashboard/shared/PaymentStateTag.tsx")));
  assert.match(src("types/api.d.ts"), /payment\?: InvoicePaymentState/);
});
