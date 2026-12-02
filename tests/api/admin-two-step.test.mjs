// Phase 7D — admin two-step sign-in on the website: the login form's second step and the
// settings card. Structural checks (same style as the other dashboard tests); the server side is
// covered by the backend's phase7d-admin-2fa tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("login thunk: `twoFactorRequired` asks for the code and never stores a session", () => {
  const slice = src("app/store/slices/authSlice.ts");
  assert.match(slice, /if \(res && res\.data && res\.data\.twoFactorRequired === true\) \{\s*dispatch\(loginNeedsCode\(\)\);\s*return "code";/);
  assert.match(slice, /if \(res && res\.data && res\.data\.user && res\.data\.token\) \{\s*dispatch\(loginSuccess\(res\.data\.user\)\);\s*localStorage\.setItem\("token", res\.data\.token\);/);
  const needsCode = slice.slice(slice.indexOf("loginNeedsCode(state)"), slice.indexOf("loginFailure(state"));
  assert.match(needsCode, /state\.isAuthenticated = false;/);
  assert.ok(!/localStorage/.test(needsCode));
});

test("login form: the code field appears only after the server asks; the code is sent only then", () => {
  const form = src("components/dashboard/Login.tsx");
  assert.match(form, /const \[needCode, setNeedCode\] = useState\(false\);/);
  assert.match(form, /if \(outcome === "code"\) setNeedCode\(true\);/);
  assert.match(form, /\{needCode && \(\s*<Form\.Item\s*name="code"/);
  assert.match(form, /autoComplete="one-time-code"/);
  assert.match(form, /const code = needCode && values\.code \? values\.code\.trim\(\) : undefined;/);
  assert.match(src("app/api/backend/auth.ts"), /code\?: string;/);
});

test("settings: the two-step card is on the ADMIN settings page only", () => {
  assert.match(src("app/dashboard/admin/setting/page.tsx"), /<NotificationSettings \/>\s*<TwoStepSettings \/>/);
  const clientSettings = path.join(ROOT, "src/app/dashboard/client");
  const all = fs.readdirSync(clientSettings, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => fs.readFileSync(path.join(clientSettings, f), "utf8")).join("\n");
  assert.ok(!all.includes("TwoStepSettings"), "clients never see it");
});

test("settings card: confirmed before it is on; recovery codes shown once and must be acknowledged", () => {
  const card = src("components/dashboard/admin/TwoStepSettings.tsx");
  assert.match(card, /type Mode = "idle" \| "password" \| "scan" \| "codes" \| "off" \| "regen";/);
  assert.match(card, /startTwoStepSetup\(password\)/);
  assert.match(card, /disabled=\{!\/\^\\d\{6\}\$\/\.test\(code\.trim\(\)\)\} onClick=\{confirm\}>Turn on</);
  assert.match(card, /<Button type="primary" disabled=\{!saved\} onClick=\{finishCodes\}>Done<\/Button>/);
  assert.match(card, /localStorage\.setItem\("token", res\.data\.token\)/, "the fresh session replaces the revoked one");
  assert.match(card, /turnOffTwoStep\(password, code\.trim\(\)\)/);
  assert.ok(!/console\.(log|error|warn|info)/.test(card), "secrets and codes are never logged");
  const api = src("app/api/backend/auth.ts");
  for (const r of ["/auth/2fa/status", "/auth/2fa/setup", "/auth/2fa/enable", "/auth/2fa/disable", "/auth/2fa/recovery-codes"]) assert.ok(api.includes(`"${r}"`), r);
});
