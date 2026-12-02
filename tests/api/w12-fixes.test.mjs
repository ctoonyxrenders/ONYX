// QA W1/W2/W6 findings (website):
// - W2-1 invoice/project dates are calendar days read from UTC: the same day in every time zone,
//   and a description-only edit never sends (or shifts) a date.
// - W2-2 the invoice's project can't be changed in the edit form (shown read-only, explained);
//   the issue date can, and is really saved (only when changed).
// - W2-3 amounts (and budgets, invite validity) are reported when invalid — never clamped.
// - W6-1 the Invite Client modal stays open with its values and shows why it failed.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dayjs from "dayjs";
import { calendarDay, formatDay, fromPickerDay, localDayDate, toPickerDay } from "@/lib/calendarDate";
import { amountProblem, budgetProblem, invoiceEditPayload, termProblem } from "@/lib/invoiceForm";
import { inviteDaysProblem } from "@/lib/inviteRules";
import { formatProjectDate, projectDateRange } from "@/lib/projectDates";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

const ZONES = ["Asia/Karachi", "Europe/London", "America/New_York", "America/Los_Angeles", "Pacific/Kiritimati", "Pacific/Pago_Pago"];
const inZone = (tz, fn) => {
  const before = process.env.TZ;
  process.env.TZ = tz;
  try {
    return fn();
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
};
// INV-10003 as stored in the TEST database
const stored = { amount: 150.5, currency: "USD", status: "unpaid", issueDate: "2026-10-22T12:12:25.623Z", dueDate: "2026-11-21T00:00:00.000Z", description: "Fictional QA invoice (small amount, edited)." };

test("the old way really shifted the due date west of UTC (what W2-1 was)", () => {
  assert.equal(inZone("America/New_York", () => dayjs(stored.dueDate).format("YYYY-MM-DD")), "2026-11-20");
});

test("every time zone shows and saves back the stored calendar days", () => {
  for (const tz of ZONES) {
    inZone(tz, () => {
      const due = toPickerDay(stored.dueDate);
      const issue = toPickerDay(stored.issueDate);
      assert.equal(due.format("YYYY-MM-DD"), "2026-11-21", tz);
      assert.equal(due.date(), 21, `${tz}: the picker's own day`);
      assert.equal(issue.format("YYYY-MM-DD"), "2026-10-22", tz);
      assert.equal(fromPickerDay(due), "2026-11-21", tz);
      assert.equal(formatDay(stored.dueDate), "Nov 21, 2026", tz);
      assert.equal(formatDay(stored.dueDate, "YYYY-MM-DD"), "2026-11-21", tz);
      assert.equal(localDayDate(stored.dueDate).getDate(), 21, tz);
      assert.equal(formatProjectDate("2026-11-20T00:00:00.000Z"), "Nov 20, 2026", tz);
      assert.equal(projectDateRange("2026-11-25T00:00:00.000Z", "2027-01-15T00:00:00.000Z"), "Nov 25, 2026 – Jan 15, 2027", tz);
    });
  }
});

test("description-only edit sends only the description, in every time zone", () => {
  for (const tz of ZONES) {
    inZone(tz, () => {
      const values = {
        amount: stored.amount,
        currency: stored.currency,
        status: stored.status,
        issueDate: fromPickerDay(toPickerDay(stored.issueDate)),
        dueDate: fromPickerDay(toPickerDay(stored.dueDate)),
        description: "W2 QA TEST — new text",
      };
      assert.deepEqual(invoiceEditPayload(stored, values), { description: "W2 QA TEST — new text" }, tz);
      assert.deepEqual(invoiceEditPayload(stored, { ...values, description: stored.description }), {}, `${tz}: nothing changed`);
    });
  }
});

test("edit payload: changed fields only; issue date really sent; a paid invoice's amount/currency never", () => {
  const same = { amount: 150.5, currency: "USD", status: "unpaid", issueDate: "2026-10-22", dueDate: "2026-11-21", description: stored.description };
  assert.deepEqual(invoiceEditPayload(stored, { ...same, issueDate: "2026-10-20" }), { issueDate: "2026-10-20" });
  assert.deepEqual(invoiceEditPayload(stored, { ...same, dueDate: "2026-12-05", amount: 275.25, currency: "SGD" }), { amount: 275.25, currency: "SGD", dueDate: "2026-12-05" });
  assert.deepEqual(invoiceEditPayload(stored, { ...same, currency: "usd" }), {}, "case only: no change");
  const paid = { ...stored, status: "paid" };
  assert.deepEqual(invoiceEditPayload(paid, { ...same, status: "paid", amount: 1, currency: "GBP", description: "x" }), { description: "x" });
  assert.equal("projectId" in invoiceEditPayload(stored, { ...same, projectId: "other" }), false, "the project is never sent");
});

test("amounts: invalid values are reported with the server's messages (no rounding/clamping)", () => {
  for (const [v, msg] of [
    [0.001, "Amount must be at least 0.01."],
    [0, "Amount must be at least 0.01."],
    [-5, "Amount must be at least 0.01."],
    [10000000.5, "Amount must be at most 9,999,999.99."],
    [10000000, "Amount must be at most 9,999,999.99."],
    [1.234, "Amount can have at most 2 decimal places."],
    [NaN, "Amount must be a number."],
    ["12", "Amount must be a number."],
    [null, "Please enter amount"],
  ]) assert.equal(amountProblem(v), msg, String(v));
  for (const v of [0.01, 150.5, 9999999.99, 275.25]) assert.equal(amountProblem(v), null, String(v));
});

test("due date after the issue date and within ~5 years (calendar days, as on the server)", () => {
  assert.equal(termProblem("2026-10-22", "2026-11-21"), null);
  assert.match(termProblem("2026-10-22", "2026-10-22"), /after the issue date/);
  assert.match(termProblem("2026-10-22", "2026-10-01"), /after the issue date/);
  assert.match(termProblem("2026-10-22", "2031-10-23"), /within 5 years/);
  assert.equal(termProblem(null, "2026-11-21"), null, "missing dates are reported by 'required'");
});

test("budgets and invite validity: reported, never clamped", () => {
  assert.equal(budgetProblem(-1), "Budget can't be negative.");
  assert.equal(budgetProblem(0), null);
  assert.equal(budgetProblem(15500), null);
  for (const [v, ok] of [[1, true], [365, true], [7, true], [0, false], [366, false], [1.5, false], [-3, false]]) {
    assert.equal(inviteDaysProblem(v) === null, ok, String(v));
  }
});

test("calendarDay: plain day strings kept; junk → null", () => {
  assert.equal(calendarDay("2026-11-21"), "2026-11-21");
  assert.equal(calendarDay(""), null);
  assert.equal(calendarDay(null), null);
  assert.equal(calendarDay("not a date"), null);
  assert.equal(calendarDay({}), null);
  assert.equal(formatDay(undefined), "—");
});

test("invoice form: project read-only on edit (explained), amount input never clamps, dates as calendar days", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.match(s, /disabled=\{modalMode === "edit"\}/);
  assert.match(s, /An invoice stays with the project \(and client\) it was issued for/);
  assert.doesNotMatch(s, /<InputNumber[^>]*\bmin=/);
  assert.doesNotMatch(s, /<InputNumber[^>]*\bmax=/);
  assert.match(s, /const problem = amountProblem\(v\);/);
  assert.match(s, /issueDate: toPickerDay\(invoice\.issueDate\)/);
  assert.match(s, /dueDate: toPickerDay\(invoice\.dueDate\)/);
  assert.match(s, /const payload = invoiceEditPayload\(selectedInvoice,/);
  assert.match(s, /message\.info\("No changes to save\."\)/);
  assert.match(s, /termProblem\(fromPickerDay\(getFieldValue\("issueDate"\)\), fromPickerDay\(v\)\)/);
  assert.doesNotMatch(s, /dayjs\((?:date|selectedInvoice\.\w+|invoice\.\w+)\)\.format/);
  assert.match(src("components/dashboard/client/InvoiceList.tsx"), /localDayDate\(selectedRow\.dueDate\)/);
  assert.match(src("components/dashboard/admin/chat/RenderInvoiceCard.tsx"), /formatDay\(invoiceDetails\.dueDate\)/);
});

test("project forms: budget not clamped; dates read as calendar days", () => {
  for (const f of ["components/dashboard/admin/CreateProjectModal.tsx", "components/dashboard/admin/ViewEditProjectModal.tsx"]) {
    const s = src(f);
    assert.doesNotMatch(s, /<InputNumber[^>]*\bmin=/, f);
    assert.match(s, /budgetProblem\(v\)/, f);
    assert.doesNotMatch(s, /console\.error\("Validation Failed/, f);
  }
  assert.match(src("components/dashboard/admin/ViewEditProjectModal.tsx"), /calendarDay\(project\.startDate\)/);
  assert.match(src("components/dashboard/admin/ProjectList.tsx"), /localDayDate\(startDate\)/);
});

test("Invite Client: stays open with its values on failure, shows the reason, closes only on success", () => {
  const s = src("components/dashboard/admin/ClientList.tsx");
  const handler = s.slice(s.indexOf("const handleInviteClientSubmit"), s.indexOf("const closeInviteModal"));
  assert.match(handler, /inviteClientApi\(\{ email: values\.email, day: values\.days \}, \{ showToast: false \}\)/);
  assert.match(handler, /if \(res\.success\) \{[\s\S]*formInvite\.resetFields\(\);\s*setInviteClientModalVisible\(false\);[\s\S]*\} else \{\s*setInviteError\(/);
  assert.equal((handler.match(/setInviteClientModalVisible\(false\)/g) || []).length, 1, "closed in one place only: after success");
  assert.match(s, /<Alert type="error" showIcon role="alert"[^>]*description=\{inviteError\}/);
  assert.match(s, /inviteDaysProblem\(value\)/);
  assert.doesNotMatch(s, /<InputNumber min=\{1\}/);
  const inv = src("app/dashboard/admin/invites/page.tsx");
  assert.match(inv, /case "not-sent":/);
  assert.match(inv, /setInviteError\(res\.message \|\| "Failed to resend invite"\)/);
  assert.match(src("app/api/backend/admin.ts"), /inviteClientApi\(body: \{ email: string, day: number \}, \{ showToast = true \} = \{\}\)/);
});
