// The visitor's IP, read only from a header the hosting platform controls.
// Never from a header a visitor can set themselves.
//
// CLIENT_IP_SOURCE (server-only):
//   "vercel"     – x-real-ip, which Vercel sets to the connecting client (default when VERCEL=1)
//   "xff-hops:N" – N trusted proxies append to X-Forwarded-For; the client is the Nth entry
//                  from the right (use for Hostinger/Railway once the proxy chain is confirmed)
//   "none"       – no trusted source (default locally): per-visitor limits are skipped and the
//                  backend's global limit still applies.

import net from "node:net";

export function clientIp(headers: Headers): string | null {
  const mode = process.env.CLIENT_IP_SOURCE || (process.env.VERCEL ? "vercel" : "none");
  let ip = "";
  if (mode === "vercel") {
    ip = headers.get("x-real-ip") || "";
  } else if (/^xff-hops:\d{1,2}$/.test(mode)) {
    const hops = Number(mode.slice("xff-hops:".length));
    const list = (headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
    ip = hops >= 1 && list.length >= hops ? list[list.length - hops] : "";
  } else {
    return null;
  }
  ip = ip.replace(/^::ffff:/i, "");
  return net.isIP(ip) ? ip : null;
}
