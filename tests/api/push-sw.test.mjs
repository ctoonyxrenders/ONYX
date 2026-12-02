// The REAL public/push-sw.js, run offline in node:vm with a simulated browser (window clients that
// appear after a delay, openWindow that is slow / fails / returns null, focus / navigate failures,
// a controllable clock). Nothing touches a browser or the network.
// Phase 4H-1: privacy-safe diagnostics, link validation, display.
// Phase 4J: ONE chat tab however often notifications are clicked —
//   1 / 2 / 3 / 10 rapid clicks, several notifications, an open chat tab, no tab, slow or failing
//   openWindow → never more than one openWindow per REUSE window; an existing tab is reused.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { notificationOpenPath, listenForNotificationOpen, NOTIFICATION_OPEN_MESSAGE } from "@/lib/pushNotifications";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SW = fs.readFileSync(path.join(ROOT, "public/push-sw.js"), "utf8");
const LOCAL = "https://onyx-qa.test:3443";
const LIVE = "https://studio.example"; // stands in for the live HTTPS site
const CHAT = "/dashboard/client/chat/";
const plain = (v) => JSON.parse(JSON.stringify(v));
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

// A simulated browser. `open` controls openWindow: { delay, result: "ok"|"null"|"reject"|"hang", appearAfter }.
function browser({ origin = LOCAL, tabs = [], open = {}, matchAllFails = false } = {}) {
  let now = 1_000_000;
  let nextId = 1;
  const windows = [];
  const calls = { matchAll: 0, openWindow: [], focus: [], navigate: [], postMessage: [], get: [] };
  const logs = [];
  const handlers = {};
  const shown = [];
  const addWindow = ({ url, controlled = true, focusFails = false, navigateFails = false, navigateNull = false }) => {
    const w = { id: `w${nextId++}`, url, type: "window" };
    w.focus = async () => {
      calls.focus.push(w.id);
      if (focusFails) throw Object.assign(new Error("no gesture /dashboard/secret"), { name: "InvalidAccessError" });
      return w;
    };
    if (controlled) {
      w.navigate = async (to) => {
        calls.navigate.push([w.id, new URL(to).pathname]);
        if (navigateFails) throw new TypeError("navigate failed");
        if (navigateNull) return null;
        w.url = to;
        return w;
      };
    }
    w.postMessage = (msg) => calls.postMessage.push([w.id, plain(msg)]);
    windows.push(w);
    return w;
  };
  for (const t of tabs) addWindow(typeof t === "string" ? { url: t } : t);
  const u = new URL(origin);
  const self = {
    location: { origin: u.origin, hostname: u.hostname },
    addEventListener: (type, fn) => (handlers[type] = fn),
    registration: { showNotification: async (title, options) => shown.push({ title, options }) },
    clients: {
      matchAll: async (opts) => {
        calls.matchAll++;
        assert.deepEqual(plain(opts), { type: "window", includeUncontrolled: true });
        if (matchAllFails) throw new TypeError("matchAll failed");
        return windows.filter((w) => w.visible !== false).slice();
      },
      get: async (id) => (calls.get.push(id), windows.find((w) => w.id === id && w.visible !== false)),
      openWindow: async (url) => {
        calls.openWindow.push(new URL(url).pathname);
        if (open.delay) await tick(open.delay);
        if (open.result === "hang") return new Promise(() => {});
        if (open.result === "reject") throw Object.assign(new Error("requires a user gesture"), { name: "InvalidAccessError" });
        if (open.result === "null") return null;
        const w = addWindow({ url });
        if (open.appearAfter) {
          w.visible = false;
          setTimeout(() => (w.visible = true), open.appearAfter);
        }
        return w;
      },
    },
  };
  class FakeDate extends Date { static now() { return now; } }
  const consoleMock = { info: (...a) => logs.push(a.join(" ")), log: (...a) => logs.push(a.join(" ")), warn: (...a) => logs.push(a.join(" ")), error: (...a) => logs.push(a.join(" ")) };
  // setTimeout is scaled down 100× so the 8 s queue wait takes 80 ms in tests.
  const fastTimeout = (fn, ms) => setTimeout(fn, Math.ceil((ms || 0) / 100));
  vm.runInNewContext(SW, { self, URL, console: consoleMock, Date: FakeDate, setTimeout: fastTimeout, Promise });
  return {
    self, calls, logs, handlers, shown, windows,
    advance: (ms) => (now += ms),
    // One notification click. Returns the waitUntil promise (and checks it is set synchronously).
    click(...args) {
      const data = args.length ? args[0] : { url: CHAT }; // an explicit undefined is passed through
      let waited = null;
      const events = [];
      handlers.notificationclick({ notification: { data, close: () => events.push("close") }, waitUntil: (p) => { assert.equal(waited, null, "waitUntil once"); waited = Promise.resolve(p); } });
      assert.ok(waited, "event.waitUntil called synchronously");
      assert.deepEqual(events, ["close"], "notification closed at once");
      return waited;
    },
  };
}
const settleAll = async (ps) => {
  const r = await Promise.allSettled(ps);
  assert.ok(r.every((x) => x.status === "fulfilled"), "no click handling ever rejects");
};

test("no Onyx tab: one click → exactly one new window at the chat", async () => {
  const b = browser();
  await settleAll([b.click()]);
  assert.deepEqual(b.calls.openWindow, [CHAT]);
  assert.deepEqual(b.logs, ["[onyx-push] click received", "[onyx-push] branch new-window", "[onyx-push] openWindow ok", "[onyx-push] click done"]);
});

for (const n of [2, 3, 10]) {
  test(`${n} rapid clicks with no tab open → still exactly ONE new window; the others reuse it`, async () => {
    const b = browser();
    await settleAll(Array.from({ length: n }, () => b.click()));
    assert.deepEqual(b.calls.openWindow, [CHAT]);
    assert.equal(b.windows.length, 1);
    assert.equal(b.calls.navigate.length, 0, "the reused window already shows the chat: no reload");
  });
}

test("10 rapid clicks while the new window is slow to open and slow to appear → one window", async () => {
  const b = browser({ open: { delay: 30, appearAfter: 60 } });
  await settleAll(Array.from({ length: 10 }, () => b.click()));
  assert.deepEqual(b.calls.openWindow, [CHAT]);
  assert.equal(b.windows.length, 1);
});

test("openWindow that never answers: later clicks still run (bounded wait) and never open a second window", async () => {
  const b = browser({ open: { result: "hang" } });
  const first = b.click(); // never settles (the browser never answers) — like a real hung request
  const rest = Array.from({ length: 9 }, () => b.click());
  await settleAll(rest);
  assert.deepEqual(b.calls.openWindow, [CHAT], "one request only");
  assert.ok(b.logs.filter((l) => l === "[onyx-push] branch still-opening").length >= 1);
  void first;
});

test("openWindow returns null or fails: no repeated attempts for 15 s; a click after that may try once more", async () => {
  for (const result of ["null", "reject"]) {
    const b = browser({ open: { result } });
    await settleAll([b.click(), b.click(), b.click()]);
    assert.deepEqual(b.calls.openWindow, [CHAT], `${result}: one attempt`);
    b.advance(14_000);
    await settleAll([b.click()]);
    assert.equal(b.calls.openWindow.length, 1, `${result}: still blocked at 14 s`);
    b.advance(2_000);
    await settleAll([b.click()]);
    assert.equal(b.calls.openWindow.length, 2, `${result}: allowed again after 15 s`);
  }
});

test("a tab already showing the chat: focused only (no reload, no new window), however many clicks", async () => {
  const b = browser({ tabs: [`${LOCAL}${CHAT}`] });
  await settleAll(Array.from({ length: 10 }, () => b.click()));
  assert.deepEqual(b.calls.openWindow, []);
  assert.deepEqual(b.calls.navigate, []);
  assert.equal(b.calls.focus.length, 10);
});

test("another Onyx dashboard tab (controlled): focused and moved to the chat once; later clicks just focus it", async () => {
  const b = browser({ tabs: [`${LOCAL}/dashboard/client/invoices/`] });
  await settleAll([b.click(), b.click(), b.click()]);
  assert.deepEqual(b.calls.openWindow, []);
  assert.deepEqual(b.calls.navigate, [["w1", CHAT]]);
});

test("an Onyx dashboard tab the worker doesn't control: focused and asked to open the chat (postMessage), no new window", async () => {
  const b = browser({ tabs: [{ url: `${LOCAL}/dashboard/client/`, controlled: false }] });
  await settleAll([b.click()]);
  assert.deepEqual(b.calls.openWindow, []);
  assert.deepEqual(b.calls.postMessage, [["w1", { type: "onyx-open", path: CHAT }]]);
});

test("focus fails (no user gesture) or navigate fails / returns nothing: the existing tab is still used (message), never a new window", async () => {
  for (const tab of [{ url: `${LOCAL}/dashboard/client/`, focusFails: true }, { url: `${LOCAL}/dashboard/client/`, navigateFails: true }, { url: `${LOCAL}/dashboard/client/`, navigateNull: true }]) {
    const b = browser({ tabs: [tab] });
    await settleAll([b.click(), b.click()]);
    assert.deepEqual(b.calls.openWindow, [], JSON.stringify(tab));
    assert.ok(b.calls.postMessage.length >= 1 || b.calls.navigate.length >= 1, JSON.stringify(tab));
  }
});

test("several notifications (admin, two conversations) clicked rapidly with no tab: one window, which ends on the last clicked chat", async () => {
  const b = browser({ open: { delay: 5 } });
  await settleAll([b.click({ url: "/dashboard/admin/chat/c1/" }), b.click({ url: "/dashboard/admin/chat/c2/" }), b.click({ url: "/dashboard/admin/chat/c2/" })]);
  assert.deepEqual(b.calls.openWindow, ["/dashboard/admin/chat/c1/"]);
  assert.deepEqual(b.calls.navigate, [["w1", "/dashboard/admin/chat/c2/"]], "the same window moves to c2 (once)");
  assert.equal(b.windows.length, 1);
});

test("ordinary browsing is never touched: non-dashboard Onyx pages and other sites are not focused, navigated or messaged", async () => {
  const b = browser({ tabs: [`${LOCAL}/`, `${LOCAL}/services/exterior-visualization/`, "https://other.example/dashboard/client/", `${LOCAL}/dashboardx/`, "http://onyx-qa.test:3443/dashboard/client/"] });
  await settleAll([b.click()]);
  assert.deepEqual([b.calls.focus, b.calls.navigate, b.calls.postMessage], [[], [], []]);
  assert.deepEqual(b.calls.openWindow, [CHAT]);
});

test("listing windows fails: nothing opened, nothing rejected", async () => {
  const b = browser({ matchAllFails: true });
  await settleAll([b.click(), b.click()]);
  assert.deepEqual(b.calls.openWindow, []);
  assert.ok(b.logs.includes("[onyx-push] matchAll rejected:TypeError"));
});

test("missing, malformed and external destinations → this site's /dashboard/ only", async () => {
  for (const data of [null, undefined, {}, { url: 42 }, { url: "" }, { url: "https://evil.example/" }, { url: "//evil.example/x" }, { url: "javascript:alert(1)" }, { url: "/dashboard/../admin" }, { url: "/dashboard/x?token=abc" }, { url: "/other/" }]) {
    const b = browser();
    await settleAll([b.click(data)]);
    assert.deepEqual(b.calls.openWindow, ["/dashboard/"], String(JSON.stringify(data)));
  }
  const b = browser({ tabs: [`${LOCAL}/dashboard/admin/`] });
  await settleAll([b.click({ url: "https://evil.example/" })]);
  assert.deepEqual(b.calls.navigate, [["w1", "/dashboard/"]], "an open tab is never sent off-site");
});

test("waitUntil covers each click until its handling has finished (clicks run one after another)", async () => {
  const b = browser({ open: { delay: 40 } });
  const order = [];
  const p1 = b.click().then(() => order.push("first"));
  const p2 = b.click().then(() => order.push("second"));
  await settleAll([p1, p2]);
  assert.deepEqual(order, ["first", "second"]);
  assert.deepEqual(b.calls.openWindow, [CHAT]);
});

test("diagnostics: local test origin only; stage names / error types only — never links, ids, text or messages", async () => {
  const b = browser({ tabs: [{ url: `${LOCAL}/dashboard/admin/`, focusFails: true, navigateFails: true }] });
  await settleAll([b.click({ url: "/dashboard/admin/chat/6ae5ab143f8c9f5698623d36/" })]);
  assert.ok(b.logs.length >= 4);
  for (const l of b.logs) {
    assert.match(l, /^\[onyx-push\] [a-zA-Z]+ [a-zA-Z:-]+$/, l);
    assert.ok(!/6ae5|secret|http|dashboard|chat-|gesture/.test(l), l);
  }
  const live = browser({ origin: LIVE });
  await settleAll([live.click(), live.click()]);
  assert.deepEqual(live.logs, [], "nothing logged on the live site");
  assert.deepEqual(live.calls.openWindow, [CHAT], "same dedupe on the live site");
});

test("push display unchanged: generic text, limits, fallback, PNG icon, per-conversation tag, safe link", async () => {
  const show = async (payload) => {
    const b = browser();
    let p;
    b.handlers.push({ data: payload === undefined ? null : { json: () => (payload instanceof Error ? (() => { throw payload; })() : payload) }, waitUntil: (x) => (p = x) });
    await p;
    return plain(b.shown[0]);
  };
  assert.deepEqual(await show({ title: "Onyx Renders", body: "You have a new message from the studio.", url: CHAT, tag: "chat-c1" }), { title: "Onyx Renders", options: { body: "You have a new message from the studio.", tag: "chat-c1", renotify: false, icon: "/icons/onyx-192.png", data: { url: CHAT } } });
  const fallback = await show(undefined);
  assert.deepEqual([fallback.title, fallback.options.body, fallback.options.data.url, fallback.options.tag], ["Onyx Renders", "You have a new message.", "/dashboard/", undefined]);
  assert.equal((await show(new SyntaxError("bad json"))).title, "Onyx Renders");
  const long = await show({ title: "x".repeat(81), body: "y".repeat(201), url: "https://evil.example/", tag: "t".repeat(100) });
  assert.deepEqual([long.title, long.options.body, long.options.data.url, long.options.tag.length], ["Onyx Renders", "You have a new message.", "/dashboard/", 64]);
});

test("page side: only this site's /dashboard/ paths from the push worker are followed", () => {
  assert.equal(NOTIFICATION_OPEN_MESSAGE, "onyx-open");
  assert.equal(notificationOpenPath({ type: "onyx-open", path: CHAT }), CHAT);
  for (const bad of [null, "x", { type: "other", path: CHAT }, { type: "onyx-open" }, { type: "onyx-open", path: "https://evil.example/" }, { type: "onyx-open", path: "//evil.example/" }, { type: "onyx-open", path: "/dashboard/../x" }, { type: "onyx-open", path: "/dashboard/x?y=1" }, { type: "onyx-open", path: "/other/" }]) {
    assert.equal(notificationOpenPath(bad), null, JSON.stringify(bad));
  }
});

test("page side: the listener follows valid requests only, starts message delivery, and cleans up", () => {
  const listeners = new Set();
  let started = 0;
  const container = { addEventListener: (t, f) => t === "message" && listeners.add(f), removeEventListener: (t, f) => listeners.delete(f), startMessages: () => started++ };
  const had = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { value: { serviceWorker: container }, configurable: true });
  try {
    const opened = [];
    const stop = listenForNotificationOpen((p) => opened.push(p));
    assert.equal(started, 1);
    for (const f of listeners) {
      f({ data: { type: "onyx-open", path: CHAT } });
      f({ data: { type: "onyx-open", path: "https://evil.example/" } });
      f({ data: "noise" });
    }
    assert.deepEqual(opened, [CHAT]);
    stop();
    assert.equal(listeners.size, 0);
  } finally {
    if (had) Object.defineProperty(globalThis, "navigator", had);
    else delete globalThis.navigator;
  }
});
