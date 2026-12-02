// Form helpers: the website's password checks must match the backend boundaries
// (12–64 characters, ≤ 72 UTF-8 bytes, no trimming), and avatar helpers must never yield an
// empty image src.
import { test } from "node:test";
import assert from "node:assert/strict";
import { passwordFormatProblem, newPasswordRules, confirmPasswordRules } from "@/lib/passwordPolicy";
import { imageSrc, initials } from "@/lib/avatar";

test("password format: the same boundaries as the server", () => {
  assert.match(passwordFormatProblem("Vx9#kLm2Qp7"), /at least 12/);
  assert.equal(passwordFormatProblem("Vx9#kLm2Qp7z"), null);
  assert.equal(passwordFormatProblem("Vx9#kLm2Qp7z".repeat(5) + "aBcD"), null); // 64
  assert.match(passwordFormatProblem("Vx9#kLm2Qp7z".repeat(5) + "aBcDe"), /64 characters or fewer/);
  const emoji = (n) => Array.from({ length: n }, (_, i) => (i % 2 ? "🐘" : "🌵")).join("");
  assert.equal(passwordFormatProblem(emoji(18)), null); // 72 bytes
  assert.match(passwordFormatProblem(emoji(19)), /too long/); // 76 bytes
  assert.equal(passwordFormatProblem("correct horse battery staple"), null);
  assert.equal(passwordFormatProblem("  quiet river stone  "), null, "not trimmed");
  assert.match(passwordFormatProblem("            "), /only spaces/);
  assert.match(passwordFormatProblem("aaaaaaaaaaaa"), /repeated/);
  assert.match(passwordFormatProblem(""), /enter a password/);
});

test("antd rules: new password and confirmation", async () => {
  const validate = (rule, value, form = {}) => {
    const r = typeof rule === "function" ? rule({ getFieldValue: (k) => form[k] }) : rule;
    return r.validator ? r.validator({}, value) : Promise.resolve();
  };
  await assert.rejects(validate(newPasswordRules[0], "short"), /at least 12/);
  await validate(newPasswordRules[0], "purple elephants dance");
  const [required, match] = confirmPasswordRules("password");
  assert.equal(required.required, true);
  await assert.rejects(validate(match, "different value", { password: "purple elephants dance" }), /do not match/);
  await validate(match, "purple elephants dance", { password: "purple elephants dance" });
});

test("avatar helpers: blank URLs become undefined; initials fall back to '?'", () => {
  for (const v of ["", "   ", null, undefined]) assert.equal(imageSrc(v), undefined);
  assert.equal(imageSrc("https://res.cloudinary.com/x.png"), "https://res.cloudinary.com/x.png");
  assert.equal(initials("Jane Client Doe"), "JC");
  assert.equal(initials("  anna  "), "A");
  assert.equal(initials(""), "?");
  assert.equal(initials(undefined), "?");
  assert.equal(initials("Émile Zola"), "ÉZ");
});
