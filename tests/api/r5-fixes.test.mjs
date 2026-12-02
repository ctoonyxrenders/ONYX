// QA R5 follow-up (website):
// - R5-2: client Projects shows the start date even without an end date, and never "Jan 1, 1970";
//   the details view also labels "ongoing" projects (was "Unknown").
// - R5-3: client Projects on tablets/phones: View pinned right, description/dates in the details
//   view, overflow contained in the table.
// - R5-6: client Insights no longer overflows sideways on phones.
// - R5-7: the client chat opens its conversation once per signed-in client.
// - R5-8: chat controls have accessible labels; attach is disabled (with a reason) when attachment
//   storage isn't available; the emoji button (no picker yet) says so instead of doing nothing.
// - R5-9: the client chat header names the studio; Settings shows the account email (read-only).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { projectDate, formatProjectDate, projectDateRange } from "@/lib/projectDates";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("project dates: missing end date never hides the start, and is never 'Jan 1, 1970'", () => {
  assert.equal(projectDateRange("2026-11-20T12:00:00.000Z", null), "From Nov 20, 2026");
  assert.equal(projectDateRange("2026-11-20T12:00:00.000Z", undefined), "From Nov 20, 2026");
  assert.equal(projectDateRange("2026-11-20T12:00:00.000Z", ""), "From Nov 20, 2026");
  assert.equal(projectDateRange("2026-11-01T12:00:00.000Z", "2027-01-31T12:00:00.000Z"), "Nov 1, 2026 – Jan 31, 2027");
  assert.equal(projectDateRange(null, "2027-01-31T12:00:00.000Z"), "Until Jan 31, 2027");
  assert.equal(projectDateRange(null, null), null);
  assert.equal(projectDateRange("garbage", null), null);
  for (const v of [null, undefined, "", "garbage", {}, []]) {
    assert.equal(projectDate(v), null, JSON.stringify(v));
    assert.equal(formatProjectDate(v), "Not set");
  }
  assert.equal(formatProjectDate("2026-11-20T12:00:00.000Z"), "Nov 20, 2026");
  assert.ok(!formatProjectDate(null).includes("1970"));
});

test("client Projects: start date shown, details use safe dates and all statuses, compact layout", () => {
  const s = src("components/dashboard/client/ProjectList.tsx");
  assert.match(s, /const range = projectDateRange\(record\.startDate, record\.endDate\);/);
  assert.ok(!/!record\.startDate \|\| !record\.endDate/.test(s), "no longer requires both dates");
  assert.ok(!/format\(new Date\(selectedRow\.(start|end)Date\)/.test(s), "details no longer format a missing date");
  assert.match(s, /\{formatProjectDate\(selectedRow\.startDate\)\}/);
  assert.match(s, /\{formatProjectDate\(selectedRow\.endDate\)\}/);
  assert.match(s, /text=\{projectStatusLabel\(status\)\}/, "details label every status (ongoing was 'Unknown')");
  assert.ok(!/text="Unknown"/.test(s));
  // layout
  assert.match(s, /title: "Action",[\s\S]{0,80}fixed: "right" as const/);
  assert.match(s, /aria-label=\{`View details of /);
  assert.match(s, /key: "desc",\s*responsive: \["lg" as const\]/);
  assert.match(s, /key: "date",\s*responsive: \["md" as const\]/);
  assert.match(s, /title: "Budget",(?![\s\S]{0,80}responsive)/, "budget always visible");
  assert.match(s, /scroll=\{\{ x: "max-content" \}\}/, "overflow scrolls inside the table");
  assert.ok(!/w-\[130px\]/.test(s));
});

test("client Insights: no single-column Row with a gutter (the -8px margins caused sideways scroll)", () => {
  const s = src("app/dashboard/client/page.tsx");
  assert.ok(!/<Row gutter/.test(s));
  assert.match(s, /<ProjectInsightsCards \/>/);
});

test("client chat: the conversation is opened once per signed-in client", () => {
  const s = src("app/dashboard/client/chat/page.tsx");
  assert.match(s, /const openedForRef = useRef<string \| null>\(null\);/);
  assert.match(s, /if \(openedForRef\.current === userId\) return;\s*openedForRef\.current = userId;/);
  assert.match(s, /const response = await getConversationApi\(userId\);/);
  assert.match(s, /\}, \[isAuthenticated, userId\]\);/, "depends on the user id, not the user object");
  assert.ok(!/\}, \[isAuthenticated, user\]\);/.test(s));
  // failures can be retried; history loading and the socket join are unchanged
  assert.equal((s.match(/openedForRef\.current = null;/g) || []).length, 2);
  assert.match(s, /loadMessages\(conversationId\);/);
  assert.match(s, /socket\.emit\("join_conversation", \{ conversationId \}\);/);
});

test("chat composers: labelled controls; attach disabled with a reason when storage is unavailable", () => {
  const hook = src("hooks/useChatAttachments.ts");
  assert.match(hook, /export const ATTACH_LABEL = "Attach a file";/);
  assert.match(hook, /export const ATTACH_UNAVAILABLE_LABEL = "File attachments aren't available yet";/);
  assert.match(hook, /attachmentsAvailable: available === true/, "unknown/failed counts as unavailable");
  assert.match(src("app/api/backend/chat.ts"), /api\.get<[^>]+>>\(`\/chat\/upload-config`\)/);
  for (const f of ["app/dashboard/client/chat/page.tsx", "components/dashboard/admin/chat/Conversation.tsx"]) {
    const s = src(f);
    assert.match(s, /const \{ attachmentsAvailable, attachLabel \} = useChatAttachments\(\);/, f);
    assert.match(s, /<Tooltip title=\{attachLabel\}>\s*<span>\s*<Button[\s\S]{0,200}disabled=\{isUploading \|\| !attachmentsAvailable\}\s*aria-label=\{attachLabel\}/, f);
    assert.match(s, /aria-label="Send message"/, f);
    assert.match(s, /aria-label="Message"/, f);
    assert.match(s, /aria-label="Share a project file"/, f);
  }
  const client = src("app/dashboard/client/chat/page.tsx");
  assert.match(client, /<Button type="text" icon=\{<SmileOutlined \/>\} className="text-gray-500" disabled aria-label="Insert emoji \(not available yet\)" \/>/);
});

test("client chat header names the studio, not the client", () => {
  const s = src("app/dashboard/client/chat/page.tsx");
  assert.match(s, /const STUDIO_NAME = "Onyx Renders";/);
  assert.match(s, /<h3 className="font-semibold text-gray-900">\{STUDIO_NAME\}<\/h3>/);
  assert.ok(!/conversationInfo\?\.clientId\?\.name/.test(s));
});

test("client Settings shows the account email, read-only", () => {
  const s = src("app/dashboard/client/setting/page.tsx");
  assert.match(s, /<Mail className="w-4 h-4 mr-2 text-gray-400" \/> Email/);
  assert.match(s, /\{profileData\.email\}/);
  assert.equal((s.match(/email: res\.data\?\.email \?\? "",/g) || []).length, 2, "loaded and refreshed after saving");
  const edit = s.slice(s.indexOf("setEditData({"), s.indexOf("});", s.indexOf("setEditData({")));
  assert.ok(!/email/.test(edit), "email is not editable");
});

test("invoice Download is implemented for real (R9: server-made PDF), not a placeholder", () => {
  const s = src("components/dashboard/client/InvoiceList.tsx");
  assert.match(s, /key: "download"/);
  assert.match(s, /if \(key === "download"\) handleDownload\(record\);/);
  assert.match(s, /await downloadInvoicePdf\("client", record\)/);
});
