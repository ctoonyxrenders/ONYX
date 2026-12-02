// Client Change #2 · Phase 4A — installable app foundation: manifest values, real PNG icons at their
// declared sizes, page metadata, and NO caching service worker (the only worker is the opt-in push
// worker, unchanged, registered only on /dashboard/ after the user turns notifications on).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const manifest = () => JSON.parse(fs.readFileSync(path.join(ROOT, "public/manifest.webmanifest"), "utf8"));
const pngSize = (file) => { const b = fs.readFileSync(path.join(ROOT, "public", file)); assert.equal(b.toString("ascii", 1, 4), "PNG", file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test("manifest: installable, branded, opens the dashboard", () => {
  const m = manifest();
  assert.equal(m.name, "Onyx Renders");
  assert.equal(m.short_name, "Onyx Renders");
  assert.equal(m.start_url, "/dashboard/");
  assert.equal(m.scope, "/");
  assert.ok("/dashboard/".startsWith(m.scope), "start_url within scope");
  assert.equal(m.display, "standalone");
  assert.equal(m.theme_color, "#114046");
  assert.ok(!("prefer_related_applications" in m));
  for (const icon of m.icons) {
    const [w, h] = pngSize(icon.src.slice(1));
    assert.equal(`${w}x${h}`, icon.sizes, icon.src);
    assert.equal(icon.type, "image/png");
  }
  assert.ok(m.icons.some((i) => i.sizes === "192x192") && m.icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable"));
  assert.deepEqual(pngSize("icons/apple-touch-icon.png"), [180, 180]);
});

test("head placement (Phase 4 fix): manifest + Home Screen tags rendered in <head>, once; no streamed duplicates", () => {
  const l = src("app/layout.tsx");
  const head = l.slice(l.indexOf("<head>"), l.indexOf("</head>"));
  assert.match(head, /<link rel="manifest" href="\/manifest\.webmanifest" \/>/);
  assert.match(head, /<link rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png" sizes="180x180" \/>/);
  for (const m of ["application-name", "apple-mobile-web-app-title", "apple-mobile-web-app-capable", "mobile-web-app-capable", "apple-mobile-web-app-status-bar-style"]) assert.ok(head.includes(`name="${m}"`), m);
  assert.ok(!/appleWebApp|icons: \{ apple|applicationName/.test(l), "not also in `metadata` (it would be streamed into <body> twice)");
  assert.ok(!fs.existsSync(path.join(ROOT, "src/app/manifest.ts")), "no auto-inserted second manifest link");
  assert.match(l, /export const viewport: Viewport = \{\s*themeColor: "#114046",\s*\};/);
  assert.ok(fs.existsSync(path.join(ROOT, "public/logo/logo-without-text-theme.svg")));
});

test("no caching service worker: the only worker is the opt-in push worker (no fetch handler, PNG icon, safe click fallback)", () => {
  const workers = fs.readdirSync(path.join(ROOT, "public")).filter((f) => /sw|worker/i.test(f) && f.endsWith(".js"));
  assert.deepEqual(workers, ["push-sw.js"]);
  const sw = fs.readFileSync(path.join(ROOT, "public/push-sw.js"), "utf8");
  assert.ok(!/addEventListener\("fetch"|caches\.|cache\.put/.test(sw), "the push worker never intercepts requests or caches");
  assert.match(sw, /icon: "\/icons\/onyx-192\.png"/);
  assert.match(sw, /self\.clients\.openWindow\(target\)/, "new-window fallback (behaviour tested in push-sw.test.mjs)");
  assert.match(sw, /const safeUrl = \(url\) => \(typeof url === "string" && \/\^\\\/dashboard\\\//, "only same-site /dashboard/ links");
  const push = src("lib/pushNotifications.ts");
  assert.match(push, /navigator\.serviceWorker\.register\(PUSH_SW_URL, \{ scope: "\/dashboard\/" \}\)/);
  assert.equal((push.match(/Notification\.requestPermission\(/g) || []).length, 1, "requested in exactly one place");
  assert.match(push, /export async function turnPushOn\(publicKey: string\)[\s\S]*?const permission = await Notification\.requestPermission\(\);/);
  const settings = src("components/dashboard/shared/NotificationSettings.tsx");
  assert.ok(!/useEffect\([^)]*turnPushOn/.test(settings), "never on load");
  assert.ok(!/beforeinstallprompt/.test(src("app/layout.tsx")), "no custom install prompt");
});

test("iPhone/iPad guidance and logout of this device only", async () => {
  const { pushAvailability } = await import("@/lib/pushNotifications");
  const env = { hasServiceWorker: true, hasPushManager: true, hasNotification: true, isSecureContext: true, permission: "default" };
  const tab = pushAvailability({ ...env, hasPushManager: false, isIOS: true, isStandalone: false }, true);
  assert.equal(tab.reason, "ios-install");
  assert.match(tab.message, /Add to Home Screen/);
  assert.deepEqual(pushAvailability({ ...env, isIOS: true, isStandalone: true }, true), { ok: true }, "installed app on iPhone: allowed");
  assert.equal(pushAvailability({ ...env, isIOS: false }, false).reason, "server-off");
  assert.match(src("components/dashboard/DashboardShell.tsx"), /const res = await logoutUser\(endpoint\);/);
  assert.match(src("app/api/backend/auth.ts"), /api\.post<ApiResponse<null>>\("\/auth\/logout", pushEndpoint \? \{ pushEndpoint \} : undefined\)/);
});
