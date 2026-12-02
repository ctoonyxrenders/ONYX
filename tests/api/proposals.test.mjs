// Admin → Proposals page: admin-only endpoints, safe auto-refresh, guarded resends, no raw HTML.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROPOSAL_STATUSES, STATUS_LABELS } from "@/app/api/backend/proposals";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const api = src("app/api/backend/proposals.ts");
const page = src("app/dashboard/admin/proposals/page.tsx");

test("statuses and labels match the backend list, 'new' shown as New", () => {
  assert.deepEqual([...PROPOSAL_STATUSES], ["new", "contacted", "proposal_sent", "won", "lost", "spam"]);
  assert.equal(STATUS_LABELS.new, "New");
  for (const s of PROPOSAL_STATUSES) assert.ok(STATUS_LABELS[s], s);
});

test("the page talks only to the admin-only proposal API", () => {
  assert.match(api, /const BASE = "\/admin-only\/proposals"/);
  for (const ep of ["/status`", "/notes`", "/resend-${kind}`", "/retry-sheet`"]) assert.ok(api.includes(ep), ep);
  const listFn = api.slice(api.indexOf("export async function listProposals"), api.indexOf("export async function getProposal"));
  assert.ok(!/showToast: true/.test(listFn), "background list refresh never pops error toasts");
});

test("auto-refresh: every 30 s, only while visible, never overlapping, also on returning to the tab", () => {
  assert.match(page, /const REFRESH_MS = 30_000/);
  assert.match(page, /setInterval\(tick, REFRESH_MS\)/);
  assert.match(page, /document\.visibilityState === "visible" && load\(\{ quiet: true \}\)/);
  assert.match(page, /addEventListener\("visibilitychange", onVisible\)/);
  assert.match(page, /if \(inFlight\.current\) return;/);
  assert.match(page, /clearInterval\(timer\)/);
});

test("emails are only resent after confirmation; nothing is rendered as raw HTML", () => {
  assert.equal((page.match(/<Popconfirm/g) || []).length, 2, "studio and confirmation resends both confirm first");
  assert.ok(!/dangerouslySetInnerHTML/.test(page));
});

test("a Google Sheet link (?ref=ONX-…) opens that proposal; useSearchParams is inside Suspense", () => {
  assert.match(page, /searchParams\.get\("ref"\)/);
  assert.match(page, /<Suspense fallback=/);
});

test("Proposals is an admin menu entry only", () => {
  assert.match(src("app/dashboard/admin/layout.tsx"), /href="\/dashboard\/admin\/proposals">Proposals</);
  assert.ok(!/proposals/i.test(src("app/dashboard/client/layout.tsx")));
});
