// QA R5-1 (website): the dashboard email fields (sign in, forgot password, create client, send
// invite ×2) use one rule that mirrors the backend's — trimmed, case-insensitive, syntax-checked,
// no TLD list (so .invalid test addresses and newer/IDN TLDs are accepted), at most 254 characters.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { emailProblem, emailRules, normaliseEmail, MAX_EMAIL_LENGTH } from "@/lib/emailRules";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const a = (n) => "a".repeat(n);
const LONGEST = `${a(64)}@${a(63)}.${a(63)}.${a(57)}.com`; // 254

const VALID = [
  "qa-alpha@example.invalid", "qa-beta@example.invalid", "  QA-Alpha@Example.INVALID ", "jane.doe@gmail.com",
  "first.last+tag@sub.domain.co.uk", "o'brien@example.ie", "x_y-z@studio.design", "a@b.photography",
  "info@practice.architect", "hello@new-tld.zz", "a@b.xn--p1ai", "名前@例え.jp", LONGEST,
];
const INVALID = [
  "plainaddress", "a@b", "@example.com", "user@", "a@@b.com", "a b@c.com", "a@b..com", "a@-b.com", "a@b.com.",
  ".a@b.com", "a.@b.com", "a..b@c.com", "a@b,com", "<a@b.com>", "a@b.com\nbcc:x@y.com", "a@1.2.3.4",
  `${a(65)}@example.com`, `a@${a(64)}.com`, `${a(64)}@${a(63)}.${a(63)}.${a(58)}.com`,
];

test("QA Client Alpha/Beta, normal and newer/IDN addresses are accepted", () => {
  assert.equal(LONGEST.length, MAX_EMAIL_LENGTH);
  for (const e of VALID) assert.equal(emailProblem(e), null, e);
});

test("malformed, oversized and empty addresses are refused", () => {
  for (const e of INVALID) assert.notEqual(emailProblem(e), null, JSON.stringify(e));
  assert.equal(emailProblem(`${a(64)}@${a(63)}.${a(63)}.${a(58)}.com`), "Email is too long.");
  for (const v of ["", "   ", undefined, null, 42, {}]) assert.equal(emailProblem(v), "Email is required.", JSON.stringify(v));
});

test("whitespace and case are normalised like the server", () => {
  assert.equal(normaliseEmail("  QA-Beta@EXAMPLE.invalid \t"), "qa-beta@example.invalid");
  assert.equal(emailProblem(`  ${LONGEST}  `), null, "surrounding spaces don't count towards the length");
});

test("browser and server agree on every sample address", (t) => {
  const backend = path.resolve(ROOT, "../Onyxrender-admin-dashboard-main/src/validations/email.js");
  if (!fs.existsSync(backend)) return t.skip("backend repo not next to this one");
  const { checkEmail } = createRequire(import.meta.url)(backend);
  for (const e of [...VALID, ...INVALID]) {
    const server = checkEmail(e);
    assert.equal(emailProblem(e) === null, !server.error, `disagree on ${JSON.stringify(e)}: server ${JSON.stringify(server)}`);
    if (!server.error) assert.equal(server.email, normaliseEmail(e), "same normalised form");
  }
});

test("antd rules: required + the shared validator (no built-in type:'email' with its own TLD rules)", async () => {
  const rules = emailRules("Please input your email");
  assert.equal(rules[0].required, true);
  assert.equal(rules[0].whitespace, true);
  const validate = (v) => rules[1].validator({}, v);
  await validate("qa-alpha@example.invalid");
  await validate("  Jane@Example.COM ");
  await validate("a@b.xn--p1ai");
  await assert.rejects(validate("a@b"), /Please enter a valid email address/);
  await assert.rejects(validate(`${a(255)}@x.com`), /Email is too long/);
});

test("all five dashboard email fields use the shared rule", () => {
  const files = { "components/dashboard/Login.tsx": 2, "components/dashboard/admin/ClientList.tsx": 2, "app/dashboard/admin/invites/page.tsx": 1 };
  for (const [f, n] of Object.entries(files)) {
    const s = src(f);
    assert.equal((s.match(/rules=\{emailRules\(/g) || []).length, n, f);
    assert.ok(!/type: "email"/.test(s), `${f} still uses antd's built-in email type`);
    assert.match(s, /import \{ emailRules \} from "@\/lib\/emailRules";/);
  }
});
