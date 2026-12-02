// Phase 5C-3 — chat link safety ("You're leaving Onyx Renders"). Pure helpers + wiring checks.
// Nothing here fetches a URL or resolves DNS.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findLinkSegments, classifyLink, LEAVING_TEXT, NOTE_TEXT, MAX_LINKS } from "@/lib/externalLinks";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const ORIGIN = "http://127.0.0.1:3000";
const links = (t) => findLinkSegments(t).filter((s) => s.type === "link").map((s) => s.value);
const join = (t) => findLinkSegments(t).map((s) => s.value).join("");

test("finding links: http(s):// and www. only; trailing punctuation excluded; text reconstructs exactly", () => {
  const t = "Files: https://drive.google.com/drive/folders/abc, refs at www.archdaily.com/123 (see also https://behance.net/x).";
  assert.deepEqual(links(t), ["https://drive.google.com/drive/folders/abc", "www.archdaily.com/123", "https://behance.net/x"]);
  assert.equal(join(t), t, "no text lost or altered");
  for (const t2 of ["javascript:alert(1)", "data:text/html,<b>x</b>", "file:///etc/passwd", "mailto:a@example.com", "ftp://x.example/y", "drive.google.com/x", "final.zip", "xhttps://evil.example", "nowww.example.com", "plain words only", ""]) {
    assert.deepEqual(links(t2), [], t2);
    assert.equal(join(t2), t2);
  }
  assert.equal(links(Array.from({ length: 40 }, (_, i) => `https://s${i}.example`).join(" ")).length, MAX_LINKS, "bounded");
  assert.deepEqual(findLinkSegments(null), [{ type: "text", value: "" }]);
});

test("classification: external links show the REAL host; www → https; same-site → internal navigation", () => {
  assert.deepEqual(classifyLink("https://drive.google.com/drive/folders/abc", ORIGIN), { kind: "external", href: "https://drive.google.com/drive/folders/abc", host: "drive.google.com", notes: [] });
  assert.deepEqual(classifyLink("www.archdaily.com/123", ORIGIN), { kind: "external", href: "https://www.archdaily.com/123", host: "www.archdaily.com", notes: [] });
  for (const legit of ["https://www.behance.net/gallery/1/x", "https://www.pinterest.com/studio/villas", "https://we.tl/t-Ab12", "https://www.dropbox.com/s/a/b.zip?dl=0", "https://www.figma.com/file/AbC/mood"]) {
    const v = classifyLink(legit, ORIGIN);
    assert.equal(v.kind, "external", legit);
    assert.deepEqual(v.notes, [], `${legit}: no scary notes for ordinary design links`);
  }
  assert.deepEqual(classifyLink("http://127.0.0.1:3000/dashboard/client/chat/", ORIGIN), { kind: "internal", path: "/dashboard/client/chat/" });
  assert.deepEqual(classifyLink("http://127.0.0.1:3000/dashboard/admin/invoices?x=1#y", ORIGIN), { kind: "internal", path: "/dashboard/admin/invoices?x=1#y" });
  assert.equal(classifyLink("http://127.0.0.1:3001/dashboard/", ORIGIN).kind, "external", "another port is another site");
});

test("blocked (stay plain text): unsafe schemes, hidden destinations, control / bidi / zero-width characters, malformed", () => {
  const cases = {
    "javascript:alert(1)": "scheme", "data:text/html,x": "scheme", "file:///etc/passwd": "scheme", "ftp://x.example/a": "scheme",
    "https://paypal.com@evil.example/login": "credentials", "https://user:pw@example.com/": "credentials",
    "https://exa​mple.com": "control_chars", "https://example.com/‮gnp.exe": "control_chars", "https://evil.example\\@good.example": "control_chars",
    "https://": "malformed", "https://nodots": "malformed", "https://exa mple.com": "malformed",
  };
  for (const [url, reason] of Object.entries(cases)) assert.deepEqual(classifyLink(url, ORIGIN), { kind: "blocked", reason }, url);
  assert.equal(classifyLink("https://x.example/" + "a".repeat(3000), ORIGIN).reason, "too_long");
  assert.equal(classifyLink("", ORIGIN).kind, "blocked");
});

test("deceptive links: the host is shown as it really is, with plain-language notes", () => {
  const notes = (u) => classifyLink(u, ORIGIN).notes;
  assert.deepEqual(classifyLink("https://paypal.com.secure-login.example/login", ORIGIN).host, "paypal.com.secure-login.example", "the visible 'paypal.com' prefix doesn't hide the real host");
  assert.ok(notes("https://paypal.com.secure-login.example/login").includes("lookalike"));
  assert.ok(notes("https://onyxrenders-delivery.xyz/download").includes("lookalike"));
  assert.ok(notes("https://paypa1-secure.example/").includes("lookalike"));
  assert.ok(!notes("https://www.paypal.com/myaccount").includes("lookalike"), "the real brand domain");
  assert.ok(!notes("https://onyxrenders.com/").includes("lookalike"));
  const idn = classifyLink("https://рaypal.com/login", ORIGIN); // Cyrillic р
  assert.ok(idn.host.startsWith("xn--"), "international look-alike shown in its real (punycode) form");
  assert.ok(idn.notes.includes("punycode"));
  assert.ok(notes("http://185.22.14.9/files").includes("ip_address") && notes("http://185.22.14.9/files").includes("insecure"));
  assert.ok(notes("https://example.com:8443/x").includes("unusual_port"));
  assert.ok(notes("https://bit.ly/3xYz").includes("shortener"));
  assert.equal(classifyLink("https://example.com/%2F%2Fevil.example", ORIGIN).host, "example.com", "encoded paths don't change the host");
  for (const n of Object.keys(NOTE_TEXT)) assert.ok(NOTE_TEXT[n].length > 10);
  assert.match(NOTE_TEXT.shortener, /isn't known until you open it/, "never claims to know a redirect's destination");
});

test("dialog wording: leaving notice, the real host, not ours, Stay here / Continue to site", () => {
  assert.equal(LEAVING_TEXT.title, "You're leaving Onyx Renders");
  assert.match(LEAVING_TEXT.notOurs, /doesn't control this website/);
  assert.match(LEAVING_TEXT.notOurs, /never enter your Onyx Renders password or one-time codes/);
  assert.deepEqual([LEAVING_TEXT.stay, LEAVING_TEXT.go], ["Stay here", "Continue to site"]);
});

test("component: OFF → exactly the old plain text; ON → external links are buttons opening the dialog; safe opening; no HTML injection", () => {
  const c = src("components/dashboard/shared/ChatLinks.tsx");
  assert.match(c, /if \(!enabled \|\| !parts\) return <span>\{text\}<\/span>;/, "switch off = unchanged rendering");
  assert.match(c, /<button\s+key=\{i\}\s+type="button"[\s\S]*?onClick=\{\(\) => setPending\(v\)\}/, "external: a button, never an <a href> to another site");
  const code = c.replace(/^\s*\/\/.*$/gm, ""); // ignore comments
  assert.ok(!/<a\s/.test(code), "no raw anchors at all");
  assert.match(c, /<Link key=\{i\} href=\{v\.path\}/, "same-site: normal in-app navigation");
  assert.match(c, /if \(v\.kind === "blocked"\) return <React\.Fragment key=\{i\}>\{p\.value\}<\/React\.Fragment>;/, "blocked: plain text");
  assert.match(c, /window\.open\(href, "_blank", "noopener,noreferrer"\)/, "no reverse-tabnabbing, no referrer");
  assert.match(c, /<Button key="stay" type="primary" autoFocus onClick=\{onClose\}>/, "default = stay (focused first)");
  assert.match(c, /onCancel=\{onClose\}/, "Esc / close = stay");
  assert.match(c, /data-testid="leaving-host"[\s\S]{0,40}\{link\.host\}/, "the real host is shown prominently");
  assert.match(c, /focus-visible:ring-2/, "visible keyboard focus");
  assert.match(c, /break-all/, "long URLs wrap on phones");
  assert.ok(!/dangerouslySetInnerHTML|innerHTML|fetch\(|XMLHttpRequest/.test(c), "no HTML injection, no network");
  const lib = src("lib/externalLinks.ts").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|import\(|require\(|\bdns\b/i.test(lib), "the library never touches the network");
});

test("both chat views: same component, OFF until the server says so; attachment download buttons hardened", () => {
  for (const [file, expr, count] of [["app/dashboard/client/chat/page.tsx", "String(msg.content).trim()", 4], ["components/dashboard/admin/chat/Conversation.tsx", "msg.content as string", 3]]) {
    const s = src(file);
    assert.match(s, /const \[linkSafety, setLinkSafety\] = useState\(false\);/, `${file}: off by default`);
    assert.match(s, /setLinkSafety\(\(res\.data as \{ linkSafety\?: unknown \}\)\.linkSafety === true\);/);
    assert.equal(s.split(`<MessageText text={${expr}} enabled={linkSafety} />`).length - 1, count, `${file}: every text render goes through MessageText`);
    assert.ok(!/<span>\{(?:String\(msg\.content\)\.trim\(\)|msg\.content as string)\}<\/span>/.test(s), `${file}: no direct text render left`);
    assert.equal((s.match(/window\.open\(msg\.fileUrl, "_blank", "noopener,noreferrer"\)/g) || []).length, 2, `${file}: downloads open without opener access`);
    assert.ok(!/window\.open\(msg\.fileUrl, "_blank"\)/.test(s));
    assert.match(s, /<MessageSafetyWarning warning=\{msg\.safetyWarning\} \/>/, "scam warnings untouched");
  }
});

// ---------------- Phase 5A.2: brand notes use label boundaries (same rules as the server) ----------------
import { domainToUnicode } from "node:url";
import { punyDecode, looksLikeBrand } from "@/lib/externalLinks";

test("5A.2 dialog: ordinary words and the studio's own profile get no brand note; deceptive hosts do", () => {
  const notes = (u) => classifyLink(u, ORIGIN).notes;
  for (const u of ["https://www.pinstripe-interiors.com/gallery", "https://www.stripes-furniture.co.uk/sofas", "https://stride.com", "https://strive-design.com/rugs", "https://upworks-gym.co.uk", "https://pinstripe.shop/collections", "https://fiver-tips.co.uk/notes", "https://stripe.design/portfolio", "https://www.behance.net/onyxrenders", "https://www.pinterest.com/janedoe/stripe-wallpaper/", "https://www.tileco.com/account/specs/marble", "https://archstudio.co.uk/project/update/plan.pdf", "https://contoso.sharepoint.com/:f:/s/Tender/EAbc", "https://docs.google.com/forms/d/e/1x/viewform"]) {
    assert.ok(!notes(u).includes("lookalike"), u);
  }
  for (const u of ["https://www.paypal.com/myaccount", "https://dashboard.stripe.com/invoices", "https://checkout.stripe.com/c/pay/x", "https://onyxrenders.com/", "https://www.fiverr.com/inbox", "https://www.upwork.com/nx/wm/", "https://www.payoneer.com/"]) {
    assert.ok(!notes(u).includes("lookalike"), `official: ${u}`);
  }
  for (const u of ["https://paypal.com.secure-login.example/login", "https://paypal-billing.sharepoint.com/:b:/s/inv/pay", "https://sites.google.com/view/onyxrenders-billing/login", "https://secure-paypal.top/", "https://paypalsecure.top/", "https://0nyxrenders.com/login", "https://onyxrendres.com/pay", "https://secure-onyx-renders.top/", "https://str1pe-checkout.top/", "https://stripe-billing.top/checkout", "https://stripe.com.account-check.top/", "https://fiverr-orders.top/order/1", "https://upwork-support.help/verify", "https://payoneer-payout.web.app/claim", "https://\u0440aypal.com/signin", "https://xn--pypal-4ve.com/pay"]) {
    assert.ok(notes(u).includes("lookalike"), u);
  }
  assert.equal(classifyLink("https://\u0440aypal.com/signin", ORIGIN).host, "xn--aypal-uye.com", "the real (punycode) host is what the dialog shows");
});

test("5A.2 punycode decoder matches Node's built-in decoder; malformed input never throws", () => {
  for (const h of ["xn--pypal-4ve", "xn--aypal-uye", "xn--mnchen-3ya", "xn--bcher-kva", "xn--80ak6aa92e", "xn--fiqs8s"]) {
    assert.equal(punyDecode(h.slice(4)), domainToUnicode(`${h}.com`).split(".")[0], h);
  }
  for (const bad of ["", "-", "!!!", "a".repeat(80), "zzzzzzzzzzzzzzzzzzzz", "99999999999"]) assert.doesNotThrow(() => punyDecode(bad));
  assert.equal(looksLikeBrand("xn--mnchen-3ya.de", "/projekt"), false, "an ordinary international domain is not a brand look-alike");
});

test("5A.2 separation: the link dialog never reads scam scores, and scam warnings never depend on links being clickable", () => {
  const lib = src("lib/externalLinks.ts");
  const comp = src("components/dashboard/shared/ChatLinks.tsx");
  assert.ok(!/chatSafety|safetyWarning|safety\b/i.test(lib.replace(/^\s*\/\/.*$/gm, "")), "the link library knows nothing about scam scores");
  assert.ok(!/chatSafety|safetyWarning|MessageSafetyWarning/.test(comp), "the link component knows nothing about scam warnings");
  for (const f of ["app/dashboard/client/chat/page.tsx", "components/dashboard/admin/chat/Conversation.tsx"]) {
    const s = src(f);
    // the warning pill is driven only by msg.safetyWarning; the text only by linkSafety
    assert.match(s, /<MessageSafetyWarning warning=\{msg\.safetyWarning\} \/>/);
    assert.ok(!/enabled=\{[^}]*safety(?:Warning|Notice)/.test(s), `${f}: link rendering is not tied to scam warnings`);
  }
});
