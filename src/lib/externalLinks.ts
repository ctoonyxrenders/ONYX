// Chat link safety (Phase 5C-3) — pure helpers, no network: nothing here fetches a URL, resolves
// DNS or follows a redirect. Used only when the server enables link safety (switch OFF by default);
// otherwise chat text stays plain, exactly as before.
//
// findLinkSegments(text): splits message text into plain text and link candidates
//   (http:// https:// and www. only; bounded: ≤ 5,000 chars scanned, ≤ 20 links).
// classifyLink(raw, origin): decides what a candidate may do —
//   internal → same-origin path, normal in-app navigation;
//   external → only via the "You're leaving Onyx Renders" dialog, showing the real host;
//   blocked  → stays plain text (unsafe scheme, hidden destination, malformed…).

export type LinkSegment = { type: "text"; value: string } | { type: "link"; value: string };
export type LinkNote = "punycode" | "ip_address" | "unusual_port" | "shortener" | "lookalike" | "insecure";
export type LinkVerdict =
  | { kind: "internal"; path: string }
  | { kind: "external"; href: string; host: string; notes: LinkNote[] }
  | { kind: "blocked"; reason: "scheme" | "credentials" | "malformed" | "control_chars" | "too_long" };

export const MAX_SCAN_CHARS = 5000;
export const MAX_LINKS = 20;
const MAX_URL_LENGTH = 2048;

// Only http(s):// or www. — never javascript:, data:, file:, mailto:, etc.
const CANDIDATE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]{1,2048}/gi;
const TRAILING = /[),.;:!?\]'"}>]+$/;

export function findLinkSegments(text: string): LinkSegment[] {
  if (typeof text !== "string" || !text) return [{ type: "text", value: typeof text === "string" ? text : "" }];
  const scan = text.slice(0, MAX_SCAN_CHARS);
  const out: LinkSegment[] = [];
  let last = 0;
  let links = 0;
  for (const m of scan.matchAll(CANDIDATE)) {
    if (links >= MAX_LINKS) break;
    const start = m.index ?? 0;
    // "xhttps://…" or "evil.www.x" mid-word: not a link start
    if (start > 0 && /[A-Za-z0-9._%+-]/.test(scan[start - 1])) continue;
    const raw = m[0].replace(TRAILING, "");
    if (!raw || /^(?:https?:\/\/|www\.)$/i.test(raw)) continue;
    if (start > last) out.push({ type: "text", value: text.slice(last, start) });
    out.push({ type: "link", value: raw });
    last = start + raw.length;
    links++;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out.length ? out : [{ type: "text", value: text }];
}

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "ow.ly", "buff.ly", "rebrand.ly", "s.id", "t.ly", "v.gd", "lnkd.in", "goo.gl"]);
const BRANDS: Record<string, string[]> = {
  onyxrenders: ["onyxrenders.com"],
  paypal: ["paypal.com", "paypal.me"],
  stripe: ["stripe.com"],
  payoneer: ["payoneer.com"],
  fiverr: ["fiverr.com"],
  upwork: ["upwork.com"],
};
// Phase 5A.2 — the same brand rules as the server's detector (label boundaries, not substrings):
// distinctive names also match one typo; "stripe" is an ordinary word (pinstripe, stripes) and only
// counts next to a payment / login cue; fiverr / upwork only as whole parts or with such an affix.
const FUZZY = new Set(["onyxrenders", "paypal", "payoneer"]);
const COMMON_WORD = new Set(["stripe"]);
const AFFIX = new Set("secure security login signin logon verify verification validate billing bill pay payment payments payout payouts support help helpdesk account accounts wallet official team service services center centre online app web hq mail auth update checkout invoice invoices refund refunds resolution review alert alerts notice confirm unlock claim".split(" "));
const STRONG_PATH = /(?:^|[/._=?&-])(?:login|log-in|signin|sign-in|logon|verify|verification|password|passwd|unlock|kyc|2fa|otp|wallet|banking|webscr|validate)(?:[/._?=&#-]|$)/;
const CONFUSABLES: Record<string, string> = {
  "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "у": "y", "х": "x", "і": "i", "ј": "j", "ѕ": "s", "ԁ": "d", "һ": "h", "ӏ": "l", "ԛ": "q", "ԝ": "w",
  "α": "a", "ο": "o", "ρ": "p", "ν": "v", "τ": "t", "ι": "i", "κ": "k", "ϲ": "c", "ѵ": "v",
};
const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/./gu, (c) => CONFUSABLES[c] ?? c);
const leet = (s: string, one: string) => s.replace(/[0-9@$]/g, (c) => ({ "0": "o", "1": one, "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s" } as Record<string, string>)[c] ?? c);

// RFC 3492 punycode label decoder ("xn--aypal-uye" → "рaypal"); bounded, never throws.
export function punyDecode(label: string): string | null {
  if (!/^[a-z0-9-]{1,63}$/.test(label)) return null;
  const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700;
  let n = 128, i = 0, bias = 72;
  const out: number[] = [];
  const b = label.lastIndexOf("-");
  for (let j = 0; j < Math.max(b, 0); j++) out.push(label.charCodeAt(j));
  for (let idx = b > 0 ? b + 1 : 0; idx < label.length; ) {
    const oldi = i;
    let w = 1;
    for (let k = base; ; k += base) {
      if (idx >= label.length) return null;
      const cp = label.charCodeAt(idx++);
      const digit = cp >= 48 && cp <= 57 ? cp - 22 : cp >= 97 && cp <= 122 ? cp - 97 : base;
      if (digit >= base) return null;
      i += digit * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (digit < t) break;
      w *= base - t;
      if (w > 1e9 || i > 1e9) return null;
    }
    const len = out.length + 1;
    let delta = oldi === 0 ? Math.floor((i - oldi) / damp) : Math.floor((i - oldi) / 2);
    delta += Math.floor(delta / len);
    let k = 0;
    while (delta > ((base - tMin) * tMax) >> 1) {
      delta = Math.floor(delta / (base - tMin));
      k += base;
    }
    bias = k + Math.floor(((base - tMin + 1) * delta) / (delta + skew));
    n += Math.floor(i / len);
    i %= len;
    if (n > 0x10ffff || out.length > 63) return null;
    out.splice(i, 0, n);
    i++;
  }
  try {
    return String.fromCodePoint(...out);
  } catch {
    return null;
  }
}
const skeleton = (host: string) => fold(host.split(".").map((l) => (l.startsWith("xn--") ? punyDecode(l.slice(4)) ?? l : l)).join("."));

function brandHit(part: string, brand: string, fuzzy: boolean): boolean {
  for (const v of new Set([leet(part, "l"), leet(part, "i")])) {
    const segs = v.split(/[-_.]+/).filter(Boolean);
    const runs: string[] = [];
    for (let i = 0; i < segs.length; i++) for (let k = 2; k <= 3 && i + k <= segs.length; k++) runs.push(segs.slice(i, i + k).join(""));
    if (segs.includes(brand) || runs.includes(brand)) return true;
    if (segs.some((seg) => seg !== brand && ((seg.startsWith(brand) && AFFIX.has(seg.slice(brand.length))) || (seg.endsWith(brand) && AFFIX.has(seg.slice(0, seg.length - brand.length)))))) return true;
    if (fuzzy && FUZZY.has(brand)) {
      const max = brand.length >= 10 ? 2 : 1;
      if ([...segs, ...runs].some((seg) => seg.length >= 5 && editDistance(seg, brand, max) <= max)) return true;
    }
  }
  return false;
}
const hasAffixPart = (parts: string[]) => parts.some((p) => [leet(p, "l"), leet(p, "i")].some((v) => v.split(/[-_.]+/).some((seg) => AFFIX.has(seg))));
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
// Does this address imitate a brand? Host labels (incl. deceptive subdomains and homographs) and,
// with a login / payment cue, the path (brand pages hosted on content platforms).
export function looksLikeBrand(host: string, path: string): boolean {
  const pathParts = path.toLowerCase().split(/[/?&=#]+/).filter(Boolean).slice(0, 12);
  const strongPath = STRONG_PATH.test(path.toLowerCase());
  const hosts = [...new Set([host, skeleton(host)])];
  for (const [brand, official] of Object.entries(BRANDS)) {
    if (official.some((d) => host === d || host.endsWith(`.${d}`))) continue;
    for (const h of hosts) {
      if (h !== host && official.some((d) => h === d || h.endsWith(`.${d}`))) return true;
      const labels = h.split(".");
      if (!labels.some((lab) => brandHit(lab, brand, true))) continue;
      if (!COMMON_WORD.has(brand) || hasAffixPart([...labels, ...pathParts]) || strongPath || official.some((d) => h.includes(`${d}.`))) return true;
    }
    if (pathParts.some((p) => brandHit(p, brand, false)) && (strongPath || hasAffixPart(pathParts.filter((p) => p !== brand)))) return true;
  }
  return false;
}

export function classifyLink(raw: string, origin: string): LinkVerdict {
  if (typeof raw !== "string" || !raw) return { kind: "blocked", reason: "malformed" };
  if (raw.length > MAX_URL_LENGTH) return { kind: "blocked", reason: "too_long" };
  // control / invisible / bidi characters can disguise a destination
  if (/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤﻿\\]/.test(raw)) return { kind: "blocked", reason: "control_chars" };
  const withScheme = /^www\./i.test(raw) ? `https://${raw}` : raw;
  if (!/^https?:\/\//i.test(withScheme)) return { kind: "blocked", reason: "scheme" };
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return { kind: "blocked", reason: "malformed" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return { kind: "blocked", reason: "scheme" };
  if (url.username || url.password) return { kind: "blocked", reason: "credentials" }; // "https://paypal.com@evil.example"
  const host = url.hostname.toLowerCase(); // WHATWG URL gives ASCII (punycode) for international names
  if (!host || !host.includes(".") && host !== "localhost") return { kind: "blocked", reason: "malformed" };
  let own: URL | null = null;
  try {
    own = new URL(origin);
  } catch {
    own = null;
  }
  if (own && url.origin === own.origin) return { kind: "internal", path: `${url.pathname}${url.search}${url.hash}` };
  const notes: LinkNote[] = [];
  if (host.split(".").some((l) => l.startsWith("xn--"))) notes.push("punycode");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[")) notes.push("ip_address");
  if (url.port && url.port !== "80" && url.port !== "443") notes.push("unusual_port");
  const reg = host.split(".").slice(-2).join(".");
  if (SHORTENERS.has(host) || SHORTENERS.has(reg)) notes.push("shortener");
  if (looksLikeBrand(host, `${url.pathname}${url.search}`)) notes.push("lookalike");
  if (url.protocol === "http:") notes.push("insecure");
  return { kind: "external", href: url.href, host, notes };
}

export const LEAVING_TEXT = {
  title: "You're leaving Onyx Renders",
  goesTo: "This link goes to:",
  notOurs: "Onyx Renders doesn't control this website. Only continue if you trust it, and never enter your Onyx Renders password or one-time codes there.",
  stay: "Stay here",
  go: "Continue to site",
};
export const NOTE_TEXT: Record<LinkNote, string> = {
  punycode: "The address uses international characters that can imitate other websites.",
  ip_address: "The address is a raw IP number, not a website name.",
  unusual_port: "The address uses an unusual port.",
  shortener: "This is a link shortener: the final website isn't known until you open it.",
  lookalike: "The address looks similar to a well-known brand but isn't its official website.",
  insecure: "The connection to this website isn't encrypted (http).",
};
