/**
 * Phase 7A — baseline security headers for every website response (pages, dashboard, /_next assets).
 * Minimal on purpose so nothing existing breaks: the CSP only restricts framing, plugins and <base>;
 * scripts, styles, images, fonts, API calls, Socket.IO and the embedded video players are untouched.
 *   - frame-ancestors 'none' + X-Frame-Options DENY: no other site can frame the dashboard / Pay button;
 *   - nosniff, Referrer-Policy;
 *   - HSTS without includeSubDomains / preload (browsers ignore it on plain http, e.g. local dev).
 * The embedded Sanity Studio (/sanity) has no preview tool that frames the site, so it is unaffected.
 */
export const WEBSITE_CSP = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'";

export const SECURITY_HEADERS: { key: string; value: string }[] = [
  { key: "Content-Security-Policy", value: WEBSITE_CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=15552000" },
];
