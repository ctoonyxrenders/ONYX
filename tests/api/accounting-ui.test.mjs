// Accounting rules in the admin dashboard (the backend enforces them; the UI explains them):
// paid invoices can't be deleted, deleting a project says what happens to its invoices, and
// Insights shows payments received on since-deleted projects.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("paid invoices: Delete is disabled with the reason; unpaid ones keep the Delete action", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(s, /row\.status === "paid"\s*\?\s*\{\s*key: "delete",\s*disabled: true,/);
  assert.match(s, /Paid invoices can't be deleted: they are part of the financial record\./);
  assert.match(s, /<div onClick=\{\(\) => deleteRow\(row\)\}>\s*<DeleteOutlined \/> Delete\s*<\/div>/);
  assert.match(s, /toast\.error\(res\.message \|\| "Failed to delete invoice"\)/, "the server's 409 reason is shown");
});

test("deleting a project explains what happens to its invoices", () => {
  assert.match(src("components/dashboard/admin/ProjectList.tsx"), /unpaid invoices will be hidden and can no longer be paid\. Payments already received stay in the revenue figures\./);
});

test("Insights: payments received on since-deleted projects are shown, never hidden", () => {
  const s = src("app/dashboard/admin/page.tsx");
  assert.match(s, /\(p\.paidOnDeleted \|\| 0\) > 0/);
  assert.match(s, /Paid includes payments received on invoices of since-deleted projects/);
  assert.match(src("types/api.d.ts"), /paidOnDeleted\?: number/);
});
