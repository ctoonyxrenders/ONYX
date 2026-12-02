// Stale dashboard tab (found in the Phase 7D browser test): a 401 for this browser's current session
// → one event → the shell's existing "Sign in again". Offline.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sessionEndedBy, SESSION_ENDED_EVENT } from "@/lib/sessionExpiry";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("only a 401 for the token this browser still holds ends the session", () => {
  assert.equal(sessionEndedBy(401, "Bearer abc", "abc"), true, "revoked current token");
  assert.equal(sessionEndedBy(401, undefined, null), true, "signed out in another tab (nothing stored)");
  assert.equal(sessionEndedBy(401, "Bearer old", "new"), false, "another tab signed in again: keep the fresh session");
  assert.equal(sessionEndedBy(401, undefined, "new"), false, "a request sent before the new sign-in");
  for (const s of [200, 400, 403, 404, 409, 422, 429, 500, 503, undefined]) assert.equal(sessionEndedBy(s, "Bearer abc", "abc"), false, String(s));
  assert.equal(sessionEndedBy(401, 123, null), true, "a non-string header counts as no token");
});

test("axios: the interceptor only signals; the error is still rejected for every caller", () => {
  const a = src("app/api/backend/axios.ts");
  assert.match(a, /api\.interceptors\.response\.use\(\s*\(response\) => response,/);
  assert.match(a, /sessionEndedBy\(error\?\.response\?\.status, error\?\.config\?\.headers\?\.Authorization, localStorage\.getItem\("token"\)\)/);
  assert.match(a, /window\.dispatchEvent\(new Event\(SESSION_ENDED_EVENT\)\)/);
  assert.match(a, /return Promise\.reject\(error\);\s*\}\s*\);/);
  assert.match(a, /api\.interceptors\.request\.use\(/, "the existing request interceptor is kept");
});

test("shell: reuses signInAgain once, only while it believes it is signed in", () => {
  const s = src("components/dashboard/DashboardShell.tsx");
  assert.match(s, /window\.addEventListener\(SESSION_ENDED_EVENT, onEnded\)/);
  assert.match(s, /return \(\) => window\.removeEventListener\(SESSION_ENDED_EVENT, onEnded\)/);
  assert.match(s, /signedInRef\.current = !loading && isAuthenticated && !!user;/);
  assert.match(s, /if \(!signedInRef\.current\) return;\s*signedInRef\.current = false;/, "once, and never while loading / signed out");
  assert.match(s, /signInAgainRef\.current\(\);/);
  assert.match(s, /const signInAgain = \(\) => \{\s*try \{\s*localStorage\.removeItem\("token"\);/, "the existing path, unchanged");
  assert.equal(SESSION_ENDED_EVENT, "onyx:session-ended");
});
