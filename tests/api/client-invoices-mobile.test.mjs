// Priority 6 — Client Invoices on phones (375px) and tablets (768px): the table scrolls inside its
// card with Actions pinned, amounts stay on one line, titles truncate below 992px, the details
// popup goes to one column (stacked on phones), and menu actions fire from the whole row.
// Measured in headless Chrome at both widths during development; these checks keep the code in place.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const list = src("components/dashboard/client/InvoiceList.tsx");

test("breakpoints: phones below 576px, two-column details only from 992px", () => {
  assert.match(list, /const screens = Grid\.useBreakpoint\(\);/);
  assert.match(list, /const narrow = screens\.sm === false;/);
  assert.match(list, /const wide = screens\.lg === true;/);
});

test("table scrolls sideways inside the card; Actions pinned right; compact on phones", () => {
  assert.match(list, /scroll=\{\{ x: "max-content" \}\}/);
  assert.match(list, /title: "Actions",\s*dataIndex: "actions",\s*fixed: "right"/);
  assert.match(list, /size=\{narrow \? "small" : "middle"\}/);
  assert.match(list, /pagination=\{\{ responsive: true/);
});

test("amounts and numbers on one line; long titles truncated (full title kept) below 992px", () => {
  assert.match(list, /<span className="whitespace-nowrap">\{formatMoney\(amount, record\.currency\)\}<\/span>/);
  assert.match(list, /<span className="whitespace-nowrap">\{invoiceNumberOf\(record\)\}<\/span>/);
  assert.match(list, /className=\{`block truncate \$\{narrow \? "max-w-\[140px\]" : "max-w-\[240px\]"\}`\} title=\{title\}/);
});

test("details popup: one column below 992px, label-over-value on phones, long values wrap", () => {
  assert.match(list, /column=\{wide \? 2 : 1\}/);
  assert.match(list, /layout=\{narrow \? "vertical" : "horizontal"\}/);
  assert.match(list, /overflowWrap: "anywhere"/);
  assert.ok(!/ span=\{2\}/.test(list), "no fixed two-column spans left");
  assert.match(list, /formatMoney\(selectedRow\.amount, selectedRow\.currency, \{ withCode: true \}\)/, "amount with its own currency");
});

test("menu actions fire from the whole row; payment rules unchanged", () => {
  assert.match(list, /onClick: \(\{ key \}\) => \{\s*if \(key === "view"\) viewDetails\(record\);\s*if \(key === "payment"\) handlePayment\(record\);/);
  assert.ok(!/<span onClick=/.test(list), "no text-only click targets left");
  assert.match(list, /const payable = isSupportedCurrency\(/);
  assert.match(list, /disabled: !payable/);
  assert.match(list, /if \(record\.status !== "paid"\)/);
  assert.match(list, /aria-label="Invoice actions"/);
});

test("page: less card padding on phones", () => {
  const page = src("app/dashboard/client/invoices/page.tsx");
  assert.match(page, /<Card styles=\{\{ body: \{ padding: screens\.sm === false \? 12 : 24 \} \}\}>/);
});
