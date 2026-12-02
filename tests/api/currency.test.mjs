// Priority 2 — money display: the Project Brief form's 9 currencies everywhere, each amount in its
// own currency (never "$" or USD by default), paid invoices locked in the admin form, and Insights
// shown per currency.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CURRENCIES, formatMoney, hasAtMost2Decimals, isSupportedCurrency, currencyOptions, MAX_AMOUNT } from "@/lib/currency";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const NINE = ["USD", "GBP", "EUR", "CAD", "AUD", "CHF", "AED", "SAR", "SGD"];

test("the dashboards use exactly the Project Brief form's 9 currencies (same table, same order)", () => {
  assert.deepEqual(CURRENCIES, NINE);
  assert.deepEqual(currencyOptions.map((o) => o.value), NINE);
  assert.match(currencyOptions[3].label, /^CAD — Canadian dollar$/);
  for (const c of NINE) assert.ok(isSupportedCurrency(c));
  for (const c of ["PKR", "usd", "", undefined]) assert.ok(!isSupportedCurrency(c), String(c));
});

test("every amount shows its own currency symbol; never '$' unless it is USD", () => {
  const sym = { USD: "$", GBP: "£", EUR: "€", CAD: "CA$", AUD: "A$", CHF: "CHF", AED: "AED", SAR: "SAR", SGD: "S$" };
  for (const c of NINE) assert.equal(formatMoney(1234.5, c), `${sym[c]} 1,234.50`);
  assert.equal(formatMoney(1234.5, "SGD", { withCode: true }), "S$ 1,234.50 (SGD)");
  assert.equal(formatMoney(10, "AED", { withCode: true }), "AED 10.00");
  assert.equal(formatMoney(10, "pkr"), "PKR 10.00", "legacy codes shown as themselves");
  assert.equal(formatMoney(10, null), "— 10.00", "missing currency is never assumed to be USD");
  assert.equal(formatMoney(MAX_AMOUNT, "EUR"), "€ 9,999,999.99");
});

test("amount precision matches the server rule", () => {
  for (const ok of [1, 19.99, 0.01, 1250.5]) assert.ok(hasAtMost2Decimals(ok), String(ok));
  for (const bad of [1.005, 0.001, NaN]) assert.ok(!hasAtMost2Decimals(bad), String(bad));
});

test("no invoice, project-budget or Insights view hardcodes '$' or USD for display", () => {
  const files = [
    "components/dashboard/admin/InvoiceList.tsx",
    "components/dashboard/client/InvoiceList.tsx",
    "components/dashboard/admin/chat/RenderInvoiceCard.tsx",
    "components/dashboard/admin/chat/RenderProjectCard.tsx",
    "components/dashboard/admin/ProjectList.tsx",
    "components/dashboard/client/ProjectList.tsx",
    "app/dashboard/admin/page.tsx",
  ];
  for (const f of files) {
    const s = src(f);
    assert.ok(!/prefix="\$"|suffix="\$"|=== "USD"\s*\?\s*"\$"/.test(s), `${f} hardcodes $`);
    assert.match(s, /formatMoney\(/, `${f} uses the shared formatter`);
  }
});

test("admin invoice form: currency dropdown of the 9; amount and currency locked once paid; no going back to unpaid", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(s, /<Select options=\{currencyOptions\} disabled=\{paidLocked\}/);
  assert.ok(!/<Input value=\{'usd'\} \/>/.test(s), "free-text currency box removed");
  assert.match(s, /const paidLocked = modalMode === "edit" && selectedInvoice\?\.status === "paid"/);
  assert.match(s, /disabled=\{paidLocked\} \/>/, "amount input locked");
  assert.match(s, /<Select\.Option value="unpaid" disabled=\{paidLocked\}>/);
  // paid edits never send amount/currency: the rule lives in lib/invoiceForm.ts (behaviour tested in w12-fixes)
  assert.match(s, /const payload = invoiceEditPayload\(selectedInvoice,/);
  const form = src("lib/invoiceForm.ts");
  assert.match(form, /const locked = original\.status === "paid";/);
  assert.match(form, /if \(!locked && typeof values\.amount === "number"/);
  assert.match(form, /if \(!locked && values\.currency/);
  assert.match(s, /maxLength=\{2000\}/);
});

test("client: online payment offered only for supported currencies; Insights per currency", () => {
  const c = src("components/dashboard/client/InvoiceList.tsx");
  assert.match(c, /const payable = isSupportedCurrency\(/);
  assert.match(c, /disabled: !payable/);
  assert.ok(!/record\?\.amount \|\| 1000|"Test Project"/.test(c), "no placeholder payment values");
  const ins = src("app/dashboard/admin/page.tsx");
  assert.match(ins, /insights\?\.payments\?\.byCurrency/);
  assert.ok(!/payments\?\.total|payments\?\.completed|payments\?\.pending/.test(ins), "no combined totals");
});

test("project forms: currency dropdown of the 9 (create defaults to USD, edit preselects the project's own); never forced to usd", () => {
  const create = src("components/dashboard/admin/CreateProjectModal.tsx");
  const editForm = src("components/dashboard/admin/ViewEditProjectModal.tsx");
  for (const [name, s] of [["create", create], ["edit", editForm]]) {
    assert.ok(!/currency: "usd"/i.test(s), `${name}: no hardcoded usd`);
    assert.match(s, /<Select options=\{currencyOptions\}/, `${name}: dropdown of the 9`);
    assert.match(s, /isSupportedCurrency\(v\)/, `${name}: validates the choice`);
  }
  assert.match(create, /name="currency"[\s\S]*?initialValue="USD"/);
  assert.match(create, /currency: values\.currency/);
  assert.match(editForm, /currency: typeof project\.currency === "string" \? project\.currency\.toUpperCase\(\) : undefined/, "edit preselects the stored currency");
  assert.ok(!/const currencyOptions = \["\$ USD"\]/.test(editForm), "old single '$ USD' option removed");
  assert.match(editForm, /formatMoney\(project\.budget, project\.currency/, "budget shown in its stored currency");
});
