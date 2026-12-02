// QA R9 / R10 (website): invoice PDF download in both dashboards (server-made PDF, safe file
// names, server errors shown), and the admin chat list tolerates a deleted client.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fallbackFileName, fileNameFromDisposition, invoicePdfPath } from "@/lib/invoiceDownload";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("file names: from the server's header when safe, otherwise from the invoice number", () => {
  assert.equal(fileNameFromDisposition('attachment; filename="INV-10001.pdf"'), "INV-10001.pdf");
  assert.equal(fileNameFromDisposition("attachment; filename=INV-10002.pdf"), "INV-10002.pdf");
  assert.equal(fileNameFromDisposition('attachment; filename="../../etc/passwd"'), null, "not a .pdf → ignored");
  assert.equal(fileNameFromDisposition('attachment; filename="a b<c>.pdf"'), "a_b_c_.pdf");
  assert.equal(fileNameFromDisposition(null), null);
  assert.equal(fallbackFileName("INV-10003", "x"), "INV-10003.pdf");
  assert.equal(fallbackFileName(undefined, "abc"), "invoice-abc.pdf");
});

test("download paths: role-specific endpoints, id encoded", () => {
  assert.equal(invoicePdfPath("admin", "6adb"), "/admin-only/invoice/6adb/pdf");
  assert.equal(invoicePdfPath("client", "6adb"), "/client/invoice/6adb/pdf");
  assert.equal(invoicePdfPath("client", "../x"), "/client/invoice/..%2Fx/pdf");
});

test("helper: saves only a real PDF; shows the server's reason otherwise", () => {
  const s = src("lib/invoiceDownload.ts");
  assert.match(s, /responseType: "blob"/);
  assert.match(s, /blob\.type !== "application\/pdf"/);
  assert.match(s, /JSON\.parse\(await data\.text\(\)\)/);
  assert.match(s, /URL\.revokeObjectURL\(url\)/);
});

test("both dashboards' Download actions use the helper", () => {
  assert.match(src("components/dashboard/client/InvoiceList.tsx"), /if \(key === "download"\) handleDownload\(record\);/);
  const a = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(a, /<div onClick=\{\(\) => handleDownload\(row\)\}>\s*<DownloadOutlined \/> Download PDF/);
  assert.match(a, /await downloadInvoicePdf\("admin", row\)/);
});

test("admin chat list skips conversations whose client was deleted", () => {
  assert.match(src("components/dashboard/admin/chat/ChatMenu.tsx"), /\.filter\(\(c\) => c && c\.clientId\)/);
});

// QA R11 (responsive / console): phones get a stacked invoice preview, icon-only buttons have
// names, the clients' Actions column stays reachable, and dev-console warnings are gone.
test("admin invoice preview stacks label above value on phones", () => {
  const a = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(a, /column=\{compact \? 1 : 2\}\s*layout=\{compact \? "vertical" : "horizontal"\}/);
});

test("icon-only action buttons have accessible names", () => {
  const a = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(a, /aria-label=\{`Preview \$\{record\.invoiceNumber \|\| "invoice"\}`\}/);
  assert.match(a, /aria-label=\{`Actions for \$\{record\.invoiceNumber \|\| "invoice"\}`\}/);
  assert.match(src("components/dashboard/admin/ClientList.tsx"), /aria-label=\{`Actions for \$\{record\?\.name \|\| "client"\}`\}/);
  assert.match(src("components/dashboard/admin/ProjectList.tsx"), /aria-label=\{`Actions for \$\{record\.title \|\| "project"\}`\}/);
});

test("clients table pins its Actions column on narrow screens", () => {
  assert.match(src("components/dashboard/admin/ClientList.tsx"), /fixed: "right" as const/);
});

test("viewing an invoice never touches the (unmounted) edit form", () => {
  assert.match(src("components/dashboard/admin/InvoiceList.tsx"), /if \(mode === "view"\) return;/);
});

test("login logo is the LCP image (priority); <html> declares data-scroll-behavior", () => {
  assert.match(src("app/dashboard/login/page.tsx"), /\bpriority\b/);
  assert.match(src("app/layout.tsx"), /<html lang="en" data-scroll-behavior="smooth">/);
});
