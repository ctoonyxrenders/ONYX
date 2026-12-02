// Unit: brief validation, attachment checks and email building (no network).
import test from "node:test";
import assert from "node:assert/strict";
import { validateBrief, checkAttachment, isSubmissionId } from "../../src/app/request-a-proposal/_lib/validate.ts";
import { buildEmails } from "../../src/app/request-a-proposal/_lib/email.ts";

const brief = (over = {}) => ({
  role: "Homeowner", project: "New house", svc: ["vis", "design"], goal: "Decide what to build before I commit", stage: "Early idea",
  when: "Inside a week", cur: "GBP", band: 1, qty: { vis: 3 }, touched: true, name: "Ana <b>Bold</b>", email: "ana@example.com",
  company: "A & B <script>", loc: "Leeds", dial: "+44", phone: "7700 900123", notes: "Line 1\n<img src=x onerror=1>", ...over,
});

test("validation: accepts the survey's own answers and cleans text", () => {
  const r = validateBrief(brief());
  assert.equal(r.ok, true);
  assert.deepEqual(r.brief.qty, { vis: 3 });
});

test("validation: rejects answers the survey never offers for that role", () => {
  assert.equal(validateBrief(brief({ project: "Masterplan" })).ok, false); // an Architect project
  assert.equal(validateBrief(brief({ svc: ["bim"] })).ok, false);
  assert.equal(validateBrief(brief({ qty: { vis: 99 } })).ok, false);
  assert.equal(validateBrief(brief({ email: "nope" })).ok, false);
  assert.equal(validateBrief(brief({ dial: "+0" })).ok, false);
  assert.equal(validateBrief(brief({ name: "x".repeat(101) })).ok, false);
  assert.equal(validateBrief([]).ok, false);
});

test("attachments: type by extension AND magic bytes; names stripped of paths", () => {
  const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
  assert.deepEqual(checkAttachment("../../etc/plan v2.pdf", pdf), { ok: true, filename: "plan v2.pdf", mime: "application/pdf" });
  assert.equal(checkAttachment("evil.pdf", new TextEncoder().encode("<html>")).ok, false);
  assert.equal(checkAttachment("script.exe", pdf).ok, false);
});

test("submission ids must be UUID v4", () => {
  assert.equal(isSubmissionId("3f2b8c1e-9a4d-4e7b-8c2a-1b2c3d4e5f60"), true);
  assert.equal(isSubmissionId("3f2b8c1e-9a4d-1e7b-8c2a-1b2c3d4e5f60"), false);
  assert.equal(isSubmissionId("ONX-1234"), false);
});

test("studio email escapes visitor text; fallback flag only when not saved", () => {
  const b = validateBrief(brief()).brief;
  const normal = buildEmails(b, "ONX-10001", "14 Oct 2026", []);
  assert.ok(!normal.studio.html.includes("<script>") && normal.studio.html.includes("&lt;script&gt;"));
  assert.ok(!normal.studio.html.includes("<img src=x"));
  assert.ok(!normal.studio.subject.includes("NOT SAVED") && !normal.studio.html.includes("Not saved"));
  const fb = buildEmails(b, "ONX-F-ABCDEF12", "14 Oct 2026", [], { notSaved: true });
  assert.ok(fb.studio.subject.startsWith("[NOT SAVED] "));
  assert.ok(fb.studio.html.includes("Not saved to the database") && fb.studio.html.includes("brief-ONX-F-ABCDEF12.json"));
  assert.ok(fb.studio.text.startsWith("NOT SAVED TO THE DATABASE"));
});

test("client confirmation repeats only the visitor's own name and fixed-list answers", () => {
  const b = validateBrief(brief()).brief;
  const { confirm } = buildEmails(b, "ONX-10001", "14 Oct 2026", []);
  for (const s of ["onerror", "A &amp; B", "A & B", "Leeds", "7700"]) assert.ok(!confirm.html.includes(s) && !confirm.text.includes(s), s);
  assert.ok(confirm.html.includes("Ana") && !confirm.html.includes("<b>Bold</b>"), "name shown, escaped");
});
