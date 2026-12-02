// P2 completion — the client's project and invoice lists show the server's existing warning pill
// next to Studio-written descriptions (hidden credential text is already replaced by the server).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("client project list (pop-up + details) and invoice details show the existing MessageSafetyWarning", () => {
  const p = src("components/dashboard/client/ProjectList.tsx");
  assert.match(p, /import \{ MessageSafetyWarning \} from "@\/components\/dashboard\/shared\/ChatSafety";/);
  assert.match(p, /<MessageSafetyWarning warning=\{record\.safetyWarning\} \/>/, "the See Description pop-up");
  assert.match(p, /<MessageSafetyWarning warning=\{selectedRow\.safetyWarning\} \/>/, "the details view");
  const i = src("components/dashboard/client/InvoiceList.tsx");
  assert.match(i, /<MessageSafetyWarning warning=\{selectedRow\.safetyWarning\} \/>/);
  assert.match(src("types/api.d.ts"), /interface ClientProject \{[\s\S]*?safetyWarning\?: SafetyWarning/);
});
