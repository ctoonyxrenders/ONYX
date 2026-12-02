// Regression guard: no console.* call in the website may log tokens, passwords, emails, response
// data, form values/payloads or (in dashboard/auth code) raw error objects — use errorSummary().
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanSource, listFiles } from "./logScanner.mjs";
import { errorSummary } from "../../src/lib/safeLog.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// Account, session, admin and server-route (mail) code: raw error objects are not allowed here (axios errors carry the
// request, antd validation errors carry every form value).
const DASHBOARD_SCOPE = ["src/app/dashboard", "src/components/dashboard", "src/components/layout", "src/app/api", "src/app/store", "src/lib/socket.ts", "src/lib/mailer.ts"];
const inScope = (rel) => DASHBOARD_SCOPE.some((d) => rel === d || rel.startsWith(d + "/"));

test("scanner flags the unsafe patterns removed in Phase 3", () => {
  const bad = [
    'console.log("Attaching token to request:", token);',
    'console.log("TOKEN FOUND", token)',
    'console.log("TOKEN", token)',
    'console.log("body", body)',
    'console.log("RESEND VALUES", values);',
    'console.log("VALUES", values)',
    'console.log("RESPONSE PROJECTS", res.data)',
    'console.log("Admin Insights:", res.data);',
    'console.error("Validation Failed:", info);',
    'console.error("Registration Error:", error);',
    'console.error("Failed to fetch invoices:", res);',
    'console.log("pw", values.password)',
  ];
  for (const line of bad) assert.equal(scanSource(line).length, 1, `not flagged: ${line}`);
});

test("scanner accepts safe, sanitized logging", () => {
  const ok = [
    'console.error("Registration Error:", errorSummary(error));',
    'console.error("Failed to fetch invoice:", res.message);',
    'console.error("Failed to fetch insights:", response?.message);',
    'console.error("EMAIL_USER / EMAIL_PASSWORD are not configured.");',
    'console.error("Proposal studio email failed (stored, recoverable):", ref);',
    'console.warn("Reached maximum page limit while fetching projects");',
  ];
  for (const line of ok) assert.deepEqual(scanSource(line), [], `wrongly flagged: ${line}`);
  // Outside the dashboard, a raw error object is tolerated (public pages, server mail routes).
  assert.deepEqual(scanSource('console.error("Failed to fetch logos:", error);', { rawErrorsAllowed: true }), []);
});

test("no sensitive logging in website src/", () => {
  const files = listFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".js", ".jsx", ".mjs"]);
  assert.ok(files.length > 50, "scanner found the source files");
  const findings = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f).split(path.sep).join("/");
    for (const x of scanSource(fs.readFileSync(f, "utf8"), { rawErrorsAllowed: !inScope(rel) })) {
      findings.push(`${rel}:${x.line} ${x.call}\n    → ${x.problems.join("; ")}`);
    }
  }
  assert.deepEqual(findings, [], "unsafe console logging:\n" + findings.join("\n"));
});

test("errorSummary hides axios request data and antd form values", () => {
  const secret = "My-Secret-Passphrase 1";
  const axiosErr = Object.assign(new Error(`Request failed ${secret}`), {
    name: "AxiosError", code: "ERR_BAD_REQUEST", isAxiosError: true,
    config: { data: JSON.stringify({ password: secret }) }, response: { status: 400, data: { message: secret } },
  });
  const formErr = { values: { password: secret, email: "a@b.co" }, errorFields: [{ name: ["password"], errors: ["Too short"] }, { name: ["email"] }] };
  assert.equal(errorSummary(axiosErr), "AxiosError code=ERR_BAD_REQUEST status=400");
  assert.equal(errorSummary(formErr), "validation failed (password, email)");
  for (const s of [errorSummary(axiosErr), errorSummary(formErr)]) assert.ok(!s.includes(secret) && !s.includes("a@b.co"));
  let te;
  try { null.x; } catch (e) { te = e; }
  assert.match(errorSummary(te), /^TypeError: Cannot read properties of null/);
  assert.equal(errorSummary(new SyntaxError(`"${secret}" is not valid JSON`)), "SyntaxError");
  assert.equal(errorSummary(undefined), "unknown error");
});

test("errorSummary keeps no user-controlled names, values, codes or field names", () => {
  const secret = "tok3nSecretValue";
  const obj = null;
  let te;
  try { obj[secret]; } catch (e) { te = e; }
  assert.ok(te.message.includes(secret), "precondition: the raw message carries the value");
  const cases = [
    te,
    new TypeError(`URL constructor: https://user:${secret}@host is not a valid URL.`),
    new TypeError(`${secret} is not a function`),
    new ReferenceError(`${secret} is not defined`),
    { name: `user ${secret}`, code: secret },
    Object.assign(new Error("x"), { name: `Bad ${secret}`, code: `tok_9f86d081884c7d65` }),
    { errorFields: [{ name: [`${secret} with spaces`] }, { name: ["password"] }] },
  ];
  for (const c of cases) assert.ok(!errorSummary(c).includes(secret) && !errorSummary(c).includes("9f86d0"), errorSummary(c));
  assert.equal(errorSummary(cases[6]), "validation failed (?, password)");
  assert.equal(errorSummary(new TypeError("Failed to fetch")), "TypeError: network request failed");
  assert.equal(errorSummary({}), "non-error object");
});
