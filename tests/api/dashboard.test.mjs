// Dashboard access and layout regressions:
// - redirects depend only on the server-verified role, never on the URL;
// - guards use replace() so Back cannot return to a page the user may not see;
// - chat panels fit the visible screen instead of stacking 100vh boxes.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { homeFor, redirectFor, LOGIN_PATH } from "@/lib/dashboardRoutes";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("homeFor: each verified role has one home; anything else signs in as a client", () => {
  assert.equal(homeFor("admin"), "/dashboard/admin");
  assert.equal(homeFor("client"), "/dashboard/client");
  for (const r of [undefined, null, "", "Admin", "superuser", 1]) assert.equal(homeFor(r), LOGIN_PATH.client);
});

test("redirectFor: role isolation matrix", () => {
  // signed out → that area's sign-in
  assert.equal(redirectFor("client", false, undefined), LOGIN_PATH.client);
  assert.equal(redirectFor("admin", false, undefined), LOGIN_PATH.admin);
  // a client opening admin pages goes to the client dashboard, and vice versa
  assert.equal(redirectFor("admin", true, "client"), "/dashboard/client");
  assert.equal(redirectFor("client", true, "admin"), "/dashboard/admin");
  // the right role stays
  assert.equal(redirectFor("client", true, "client"), null);
  assert.equal(redirectFor("admin", true, "admin"), null);
  // an unknown role never stays anywhere
  assert.notEqual(redirectFor("admin", true, "editor"), null);
  assert.notEqual(redirectFor("client", true, undefined), null);
});

test("login redirects by the verified user's role, not the ?role= in the URL", () => {
  const login = src("components/dashboard/Login.tsx");
  assert.ok(!login.includes("`/dashboard/${role}`"), "no redirect built from the URL role");
  // the verified role decides; a client-only return path (Let's Talk) applies to client accounts only
  assert.match(login, /const target = user\.role === "client" \? safeClientNext\(next\) : null;\s*router\.replace\(target \?\? homeFor\(user\.role\)\)/);
});

test("/dashboard has no public role picker and routes by verified role", () => {
  const entry = src("app/dashboard/page.tsx");
  assert.ok(!/handleRoleSelection|Shield|Users/.test(entry));
  assert.match(entry, /homeFor\(user\.role\)/);
});

test("both dashboards use the shared shell with their own area; the shell guards by verified role", () => {
  const shell = src("components/dashboard/DashboardShell.tsx");
  assert.match(shell, /redirectFor\(area, isAuthenticated && !!user, user\?\.role\)/);
  assert.match(shell, /router\.replace\(target\)/);
  assert.match(shell, /router\.replace\(LOGIN_PATH\[area\]\)/, "logout uses replace");
  assert.match(shell, /user\.role !== area\) return null/, "nothing renders for another role");
  assert.ok(!/router\.push\(/.test(shell), "no push-based navigation in the shell");

  const client = src("app/dashboard/client/layout.tsx");
  const admin = src("app/dashboard/admin/layout.tsx");
  assert.match(client, /<DashboardShell area="client" title="Client Dashboard"/);
  assert.match(admin, /<DashboardShell area="admin" title="Admin Dashboard"/);
  // separate features: admin-only pages never appear in the client menu
  for (const page of ["clients", "invites"]) {
    assert.match(admin, new RegExp(`/dashboard/admin/${page}`));
    assert.ok(!client.includes(`/${page}"`), `client menu must not link to ${page}`);
  }
  assert.ok(!/\/dashboard\/admin/.test(client), "client menu links only to client pages");
  assert.ok(!/\/dashboard\/client/.test(admin), "admin menu links only to admin pages");

  const root = src("app/dashboard/layout.tsx");
  assert.match(root, /addEventListener\("pageshow"/, "listens for back/forward cache restores");
  assert.match(root, /if \(e\.persisted\) window\.location\.reload\(\)/, "restored pages re-check the session");
});

test("chat panels fit the visible viewport; nothing stacks 100vh", () => {
  for (const file of ["app/dashboard/client/chat/layout.tsx", "app/dashboard/admin/chat/layout.tsx"]) {
    const s = src(file);
    assert.match(s, /useVisibleViewportHeight\(\)/, file);
    assert.match(s, /dashboard-chat/, file);
  }
  for (const file of ["app/dashboard/client/chat/layout.tsx", "app/dashboard/client/chat/page.tsx", "app/dashboard/admin/chat/layout.tsx", "components/dashboard/admin/chat/Conversation.tsx", "components/dashboard/admin/chat/ChatMenu.tsx"]) {
    const s = src(file);
    assert.ok(!/h-screen|100vh|80vh/.test(s), `${file} must not size itself to the full viewport`);
  }
  const css = src("app/globals.css");
  assert.match(css, /\.dashboard-chat\s*\{[\s\S]*height:\s*calc\(var\(--app-vh, 100dvh\) - 64px\)/);
  assert.match(css, /html\.viewport-locked/);
  // the message list scrolls inside the panel; the input never shrinks away
  const page = src("app/dashboard/client/chat/page.tsx");
  assert.match(page, /flex-1 min-h-0 overflow-y-auto/);
  assert.match(page, /p-2 sm:p-4 flex items-center gap-2 shrink-0/);
});

test("admin chat shows list or conversation on phones, with a way back", () => {
  const s = src("app/dashboard/admin/chat/layout.tsx");
  assert.match(s, /inConversation \? "hidden md:flex" : "flex"/);
  assert.match(s, /href="\/dashboard\/admin\/chat"/);
});

test("shared sidebar uses the brand palette and accessible controls; old styles gone from both layouts", () => {
  const shell = src("components/dashboard/DashboardShell.tsx");
  assert.match(shell, /export const BRAND = "#114046"/);
  assert.match(shell, /aria-label=\{collapsed \? "Open menu" : "Close menu"\}/);
  assert.match(shell, /aria-label="Log out"/);
  assert.match(shell, /itemHeight: 48/);
  assert.match(shell, /isChat \? "p-0 min-w-0"/, "chat pages fill the content area");
  for (const file of ["components/dashboard/DashboardShell.tsx", "app/dashboard/client/layout.tsx", "app/dashboard/admin/layout.tsx"]) {
    assert.ok(!/#97d1d6|bg-red-600/.test(src(file)), `${file}: old off-brand colours removed`);
  }
});
