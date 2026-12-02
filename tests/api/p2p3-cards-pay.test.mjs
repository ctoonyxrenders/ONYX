// P2 (client-only warnings in project / invoice cards) and P3 (visible checkout errors) — website
// wiring. The server decides; the cards only show its existing allowlisted warning shape.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("P2: both cards show the EXISTING warning pill from the server's response (nothing new, no HTML)", () => {
  for (const [file, v] of [["components/dashboard/admin/chat/RenderProjectCard.tsx", "projectDetails"], ["components/dashboard/admin/chat/RenderInvoiceCard.tsx", "invoiceDetails"]]) {
    const s = src(file);
    assert.match(s, /import \{ MessageSafetyWarning \} from "@\/components\/dashboard\/shared\/ChatSafety";/, file);
    assert.ok(s.includes(`<MessageSafetyWarning warning={${v}.safetyWarning} />`), `${file}: pill from the response`);
    assert.ok(!/dangerouslySetInnerHTML/.test(s), file);
  }
  const types = src("types/api.d.ts");
  assert.match(types, /safetyWarning\?: SafetyWarning/);
});

test("P3: a refused or failed Pay shows the server's message with the page's existing toast", () => {
  const s = src("components/dashboard/client/InvoiceList.tsx");
  assert.match(s, /toast\.error\(res\?\.message \|\| "Couldn't start the payment\. Please try again\."\)/);
  assert.match(s, /window\.location\.href = res\.data\?\.url \|\| "\/";/, "the successful redirect is unchanged");
  assert.match(s, /makePayment\(payload\)/, "the existing checkout call is unchanged");
});
