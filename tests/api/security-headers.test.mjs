// Phase 7A — the website sends the baseline security headers on every route.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECURITY_HEADERS, WEBSITE_CSP } from "../../src/lib/securityHeaders.ts";

const byKey = Object.fromEntries(SECURITY_HEADERS.map((h) => [h.key, h.value]));

test("baseline headers: clickjacking, nosniff, referrer, HSTS, minimal CSP", () => {
  assert.equal(byKey["X-Frame-Options"], "DENY");
  assert.equal(byKey["X-Content-Type-Options"], "nosniff");
  assert.equal(byKey["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(byKey["Strict-Transport-Security"], "max-age=15552000");
  assert.equal(byKey["Content-Security-Policy"], WEBSITE_CSP);
});

test("the CSP is minimal: it never restricts scripts, styles, images, connections or frames we embed", () => {
  assert.equal(WEBSITE_CSP, "frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
  for (const d of ["default-src", "script-src", "style-src", "img-src", "connect-src", "frame-src", "font-src", "sandbox"]) {
    assert.ok(!WEBSITE_CSP.includes(d), d);
  }
  assert.ok(!/includeSubDomains|preload/.test(byKey["Strict-Transport-Security"]));
});

test("next.config applies them to every route and hides X-Powered-By", () => {
  const cfg = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");
  assert.match(cfg, /poweredByHeader:\s*false/);
  assert.match(cfg, /source:\s*"\/:path\*",\s*headers:\s*SECURITY_HEADERS/);
  assert.match(cfg, /async redirects\(\)/, "existing redirects kept");
});
