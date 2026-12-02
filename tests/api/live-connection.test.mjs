// Phase 5C-2A — live chat re-authentication (client side) + connection status banner.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isAuthConnectError, socketAuthPayload, LIVE_STATUS_TEXT, OFFLINE_GRACE_MS } from "@/lib/liveConnection";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("only the server's auth refusals count as a sign-in problem; network errors don't", () => {
  for (const m of ["No token provided", "Invalid token", "User not found", "Authentication error"]) assert.equal(isAuthConnectError(new Error(m)), true, m);
  for (const e of [new Error("xhr poll error"), new Error("websocket error"), new Error("timeout"), new Error("Not authorized"), null, undefined, "Invalid token", {}, { message: 42 }]) assert.equal(isAuthConnectError(e), false, String(e && e.message));
});

test("handshake auth carries only the login token (bounded); nothing when absent or storage fails", () => {
  assert.deepEqual(socketAuthPayload(() => "a.b.c"), { token: "a.b.c" });
  assert.deepEqual(socketAuthPayload(() => null), {});
  assert.deepEqual(socketAuthPayload(() => ""), {});
  assert.deepEqual(socketAuthPayload(() => "x".repeat(5000)), {});
  assert.deepEqual(socketAuthPayload(() => { throw new Error("storage blocked"); }), {});
});

test("status wording: plain, non-alarming, no error details or token talk; brief blips stay silent", () => {
  assert.match(LIVE_STATUS_TEXT.auth, /sign in again/i);
  assert.match(LIVE_STATUS_TEXT.offline, /Reconnecting/);
  for (const t of Object.values(LIVE_STATUS_TEXT)) assert.ok(!/token|cookie|jwt|error|401|403|unauthori[sz]ed/i.test(t), t);
  assert.ok(OFFLINE_GRACE_MS >= 10000, "ordinary interruptions shorter than the grace period show nothing");
});

test("socket client: cookie first (withCredentials) + handshake auth callback; never a URL token", () => {
  const s = src("lib/socket.ts");
  assert.match(s, /withCredentials: true/);
  assert.match(s, /auth: \(cb\) => cb\(socketAuthPayload\(/, "callback form: re-read on every reconnect");
  assert.match(s, /localStorage\.getItem\("token"\)/);
  assert.ok(!/query:|\?token=|token=\$\{/.test(s), "no token in the URL / query");
});

test("status hook: auth refusals at once, network drops only after the grace period, cleared on (re)connect", () => {
  const h = src("hooks/useLiveConnectionStatus.ts");
  assert.match(h, /socket\.on\("connect", onConnect\)/);
  assert.match(h, /socket\.on\("connect_error", onConnectError\)/);
  assert.match(h, /if \(isAuthConnectError\(err\)\) \{\s*clear\(\);\s*setStatus\("auth"\);\s*\} else soonOffline\(\);/);
  assert.match(h, /reason === "io server disconnect"/);
  assert.match(h, /setTimeout\(\(\) => setStatus\(\(s\) => \(s === "auth" \? s : "offline"\)\), OFFLINE_GRACE_MS\)/);
  assert.match(h, /const onConnect = \(\) => \{\s*clear\(\);\s*setStatus\("ok"\);/);
  assert.match(h, /socket\.off\("connect", onConnect\);[\s\S]*socket\.off\("connect_error", onConnectError\);[\s\S]*socket\.off\("disconnect", onDisconnect\);/, "cleaned up");
});

test("dashboard shell: subtle banner only when not ok; 'Sign in again' clears the local session only (no server logout, push untouched)", () => {
  const s = src("components/dashboard/DashboardShell.tsx");
  assert.match(s, /const live = useLiveConnectionStatus\(!loading && isAuthenticated && user\?\.role === area\);/);
  assert.match(s, /\{live !== "ok" && \(\s*<Alert/);
  assert.match(s, /type=\{live === "auth" \? "warning" : "info"\}/);
  assert.match(s, /action=\{live === "auth" \? <Button size="small" onClick=\{signInAgain\}>Sign in again<\/Button> : undefined\}/);
  const fn = /const signInAgain = \(\) => \{([\s\S]*?)\n  \};/.exec(s)[1];
  assert.match(fn, /localStorage\.removeItem\("token"\)/);
  assert.match(fn, /router\.replace\(LOGIN_PATH\[area\]\)/);
  assert.ok(!/turnPushOff|logoutUser|currentPushEndpoint/.test(fn), "keeps this device's desktop notifications");
});
