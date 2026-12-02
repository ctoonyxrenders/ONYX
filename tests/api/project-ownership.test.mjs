// Priority 4 — project ownership: the edit form never sends (or offers to change) the client, and
// failed create/update requests keep the form open with the server's message instead of closing.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("edit form: client shown read-only, never part of the submitted values", () => {
  const s = src("components/dashboard/admin/ViewEditProjectModal.tsx");
  assert.ok(!/name="clientId"/.test(s), "no clientId form field");
  assert.ok(!/setFieldValue\('clientId'/.test(s), "clientId not injected before submit");
  assert.ok(!/client: project\.clientId/.test(s));
  assert.match(s, /A project's client can't be changed\./);
  assert.match(s, /onUpdate: \(values: UpdateProjectBody\) => void/);
});

test("types: updates have no clientId", () => {
  const t = src("types/api.d.ts");
  assert.match(t, /type UpdateProjectBody = Omit<CreateProjectBody, "clientId" \| "endDate">/);
  assert.match(src("app/api/backend/admin.ts"), /updateProjectApi\(projectId: string, body: UpdateProjectBody\)/);
});

test("project list: failed create/update keep the form open and show the reason", () => {
  const s = src("components/dashboard/admin/ProjectList.tsx");
  assert.match(s, /if \(!resCreateProject\.success \|\| !resCreateProject\.data\?\._id\) \{\s*\/\/[^\n]*\n\s*toast\.error\(resCreateProject\.message/);
  assert.match(s, /const res = await updateProjectApi\(selectedProject\._id, values\);\s*if \(!res\.success\) return;/);
});
