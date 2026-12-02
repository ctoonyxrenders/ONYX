// QA R4 follow-up (website): project forms offer every status the backend accepts (incl. Ongoing)
// with the stored lowercase values and the right preselection; the admin Invoices and Projects
// tables keep amount/status/actions reachable on narrow and desktop screens; the career apply page
// no longer imports types from the generated .next folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECT_STATUSES, projectStatusOptions, normaliseProjectStatus, projectStatusLabel } from "@/lib/projectStatus";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("status list matches the backend enum exactly, as lowercase values with readable labels", () => {
  assert.deepEqual([...PROJECT_STATUSES], ["pending", "ongoing", "completed"]);
  assert.deepEqual(projectStatusOptions, [
    { value: "pending", label: "Pending" },
    { value: "ongoing", label: "Ongoing" },
    { value: "completed", label: "Completed" },
  ]);
  // When the backend repo sits next to this one, check the model and validator still agree.
  const backend = path.resolve(ROOT, "../Onyxrender-admin-dashboard-main/src");
  if (fs.existsSync(backend)) {
    const model = fs.readFileSync(path.join(backend, "models/project.js"), "utf8");
    assert.match(model, /values: \["pending", "ongoing", "completed"\]/);
    const joi = fs.readFileSync(path.join(backend, "validations/projectSchemaValidate.js"), "utf8");
    for (const s of PROJECT_STATUSES) assert.match(joi, new RegExp(`status: Joi\\.string\\(\\)\\.valid\\([^)]*"${s}"`));
  }
});

test("normaliseProjectStatus maps any casing to the stored value; unknown values give no preselection", () => {
  assert.equal(normaliseProjectStatus("ongoing"), "ongoing");
  assert.equal(normaliseProjectStatus("Ongoing"), "ongoing");
  assert.equal(normaliseProjectStatus(" COMPLETED "), "completed");
  assert.equal(normaliseProjectStatus("Pending"), "pending");
  assert.equal(normaliseProjectStatus("active"), undefined);
  assert.equal(normaliseProjectStatus(undefined), undefined);
  assert.equal(projectStatusLabel("ongoing"), "Ongoing");
  assert.equal(projectStatusLabel("weird"), "weird");
  assert.equal(projectStatusLabel(null), "—");
});

test("Create Project: all statuses offered from the shared list, defaulting to pending", () => {
  const s = src("components/dashboard/admin/CreateProjectModal.tsx");
  assert.match(s, /<Select placeholder="Select status" options=\{projectStatusOptions\} \/>/);
  assert.match(s, /name="status"[\s\S]{0,200}initialValue="pending"/);
  assert.ok(!/<Option value="(pending|completed|ongoing)"/.test(s), "no hand-written status options");
});

test("Edit Project: Ongoing no longer commented out; the project's status is preselected", () => {
  const s = src("components/dashboard/admin/ViewEditProjectModal.tsx");
  assert.ok(!s.includes('{/* <Option value="ongoing">'), "commented-out Ongoing option removed");
  assert.match(s, /<Select placeholder="Select status" options=\{projectStatusOptions\} \/>/);
  assert.match(s, /status: normaliseProjectStatus\(project\.status\),/);
  assert.match(s, /\{projectStatusLabel\(project\.status\)\}/, "view mode shows the label");
});

test("admin Invoices table: raw id and issue date only from lg, project from sm, actions pinned right", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(s, /title: "Invoice ID",[\s\S]{0,120}responsive: \["lg"\]/);
  assert.match(s, /title: "Issue Date",[\s\S]{0,60}responsive: \["lg"\]/);
  assert.match(s, /title: "Project",[\s\S]{0,60}responsive: \["sm"\]/);
  assert.match(s, /title: "Action",[\s\S]{0,60}fixed: "right"/);
  // Phones: the project moves under the invoice number, and a single actions button (with Preview
  // in its menu) replaces the two buttons.
  assert.match(s, /const compact = screens\.sm === false;/);
  assert.match(s, /\{compact && \(\s*<span className="block max-w-\[96px\] truncate/);
  assert.match(s, /size=\{compact \? "small" : screens\.lg === false \? "middle" : "large"\}/);
  assert.match(s, /\.\.\.\(compact\s*\? \[\{\s*key: "view"/);
  assert.match(s, /width: compact \? 56 : 104,/);
  assert.match(s, /title: "Invoice #"(?![\s\S]{0,120}responsive)/, "the invoice number is always shown");
  for (const t of ["Amount", "Status"]) assert.match(s, new RegExp(`title: "${t}",(?![\\s\\S]{0,80}responsive)`), `${t} is always shown`);
  assert.match(s, /scroll=\{\{ x: "max-content" \}\}/, "any remaining overflow scrolls inside the table");
});

test("admin Projects table: compact client cell, bounded title, actions pinned right, contained scroll", () => {
  const s = src("components/dashboard/admin/ProjectList.tsx");
  assert.match(s, /title: "Action",[\s\S]{0,80}fixed: "right"/);
  assert.match(s, /<Avatar shape="square" size=\{40\}/);
  assert.match(s, /max-w-\[220px\] break-words/);
  assert.match(s, /formatMoney\(record\.budget, record\.currency\)/);
  assert.match(s, /scroll=\{\{ x: "max-content" \}\}/);
  assert.ok(!/w-\[130px\]/.test(s), "fixed-width 130px status badges removed");
});

test("no source file imports from the generated .next folder", () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(ROOT, "src")).filter((f) => /\.(tsx?|mjs|js)$/.test(f))) {
    assert.ok(!/from\s+['"][^'"]*\.next\//.test(fs.readFileSync(f, "utf8")), `${path.relative(ROOT, f)} imports from .next`);
  }
  const page = src("app/career/job/[jobtitle]/apply/page.tsx");
  assert.match(page, /interface Props \{\s*params: Promise<\{ jobtitle: string \}>/);
});
