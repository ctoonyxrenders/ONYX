// Client Change #2 · Phase 2 — "Let's Talk": public sign-up with automatic sign-in, straight to the
// client's messages. Pure helpers are tested directly; the page/components wiring is checked in
// source (the live flow needs a guarded backend restart and approved TEST writes).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { safeClientNext, CHAT_PATH, START_PATH, homeFor } from "@/lib/dashboardRoutes";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("return path after sign-in: only this site's client dashboard pages", () => {
  for (const ok of ["/dashboard/client", "/dashboard/client/chat", "/dashboard/client/chat/"]) assert.equal(safeClientNext(ok), ok);
  for (const bad of ["https://evil.example/dashboard/client", "//evil.example", "/dashboard/admin/chat", "/dashboard/client//evil", "/dashboard/client/chat?x=1", "/dashboard/client\\evil", "javascript:alert(1)", "", null, undefined, 42, "/dashboard/client/" + "a".repeat(300)]) {
    assert.equal(safeClientNext(bad), null, String(bad));
  }
  assert.equal(CHAT_PATH.client, "/dashboard/client/chat");
  assert.equal(CHAT_PATH.admin, "/dashboard/admin/chat");
  assert.equal(START_PATH, "/dashboard/start");
  assert.equal(homeFor("admin"), "/dashboard/admin", "unchanged");
});

test("sign-up stores the server's session like login and goes straight to the client's messages", () => {
  const slice = src("app/store/slices/authSlice.ts");
  assert.match(slice, /export const registerThunk/);
  assert.match(slice, /const res = await registerSelfApi\(body\);\s*if \(res && res\.success && res\.data\) \{\s*localStorage\.setItem\("token", res\.data\.token\);\s*dispatch\(loginSuccess\(res\.data\.user\)\);/);
  assert.match(src("app/api/backend/auth.ts"), /api\.post<ApiResponse<\{ user: User, token: string \}>>\("\/auth\/register", body\)/);
  const page = src("app/dashboard/start/page.tsx");
  assert.match(page, /router\.replace\(CHAT_PATH\.client\); \/\/ signed in by the server/);
  assert.match(page, /if \(!loading && isAuthenticated && user && \(user\.role === "client" \|\| user\.role === "admin"\)\) router\.replace\(CHAT_PATH\[user\.role\]\)/, "already signed in → own chat");
  assert.match(page, /<LoginForm role="client" next=\{CHAT_PATH\.client\} \/>/, "existing clients return to their conversation");
  assert.match(page, /exists: r\.status === 409/, "duplicate email offers sign-in");
  assert.match(page, /name="website"/, "honeypot field present");
  assert.match(page, /if \(!hydrated \|\| loading \|\| \(isAuthenticated && user\)\) \{/, "first render matches the server (no hydration mismatch)");
  assert.match(page, /aria-hidden="true" className="absolute -left-\[10000px\]/);
  assert.ok(!/role:\s*["']admin/.test(page), "the form never sends a role");
  assert.ok(!/verification email|email has been sent|verified/i.test(page), "no claim that an email was sent or verified");
});

test("login honours a safe client return path only; entry points link to the start page", () => {
  const login = src("components/dashboard/Login.tsx");
  assert.match(login, /const target = user\.role === "client" \? safeClientNext\(next\) : null;\s*router\.replace\(target \?\? homeFor\(user\.role\)\);/);
  assert.match(src("components/shared/Header.tsx"), /href="\/dashboard\/start\/"[\s\S]*?Let&apos;s Talk/);
  assert.match(src("components/shared/nav/MobileMenu.tsx"), /href="\/dashboard\/start\/"[\s\S]*?Let&apos;s Talk/);
  assert.match(src("app/dashboard/login/page.tsx"), /Create an account to start a conversation/);
  assert.match(src("app/dashboard/client/chat/page.tsx"), /Start the conversation/);
  // invitation registration untouched
  assert.match(src("app/dashboard/register-client/[token]/page.tsx"), /registerClientApi\(payload\)/);
});
