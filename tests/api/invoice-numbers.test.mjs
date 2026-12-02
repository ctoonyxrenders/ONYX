// Priority 3 — permanent invoice numbers: every invoice view shows the number stored on the invoice
// (INV-10001, …), never one derived from its position in a list; "—" for invoices created before
// numbering. Creating an invoice is retry-safe and notifies the chat only once.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

const VIEWS = [
  "components/dashboard/client/InvoiceList.tsx",
  "components/dashboard/admin/InvoiceList.tsx",
  "components/dashboard/admin/chat/RenderInvoiceCard.tsx",
];

test("no invoice view numbers invoices by list position", () => {
  for (const f of VIEWS) {
    const s = src(f);
    assert.ok(!/padStart\(3|INV-\$\{|index \+ 1|findIndex\(\(inv\)/.test(s), `${f} derives a number from a position`);
    assert.match(s, /invoiceNumber \|\| "—"/, `${f} shows the stored number or —`);
  }
});

test("client list: column and detail view both use the stored number", () => {
  const s = src("components/dashboard/client/InvoiceList.tsx");
  assert.match(s, /const invoiceNumberOf = \(record: Invoice\) => record\.invoiceNumber \|\| "—"/);
  assert.match(s, /\{invoiceNumberOf\(record\)\}/);
  assert.match(s, /\{invoiceNumberOf\(selectedRow\)\}/);
});

test("admin: Invoice # column and detail; one requestId per add form; chat notified only for a new invoice", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(s, /title: "Invoice #",\s*dataIndex: "invoiceNumber"/);
  assert.match(s, /Invoice #: \{selectedInvoice\.invoiceNumber \|\| "—"\}/);
  assert.match(s, /createRequestId\.current = globalThis\.crypto\?\.randomUUID\?\.\(\)/);
  assert.match(s, /requestId: createRequestId\.current/);
  assert.match(s, /const isNew = res\.statusCode === 201/);
  assert.match(s, /if \(isNew\) \{\s*try \{\s*await sendInvoiceMessage/);
});

test("types: invoiceNumber is optional (legacy invoices) and requestId is optional on create", () => {
  const t = src("types/api.d.ts");
  assert.match(t, /invoiceNumber\?: string;/);
  assert.match(t, /requestId\?: string;/);
});
