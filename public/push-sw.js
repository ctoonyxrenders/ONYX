/* Onyx Renders — desktop notifications (Web Push) service worker.
 * Shows the notification the server sent (title, short generic text — never the message itself)
 * and, on click, focuses an open dashboard tab or opens the chat. Only same-site /dashboard/
 * links are ever opened. Click diagnostics are logged on local test origins only (see below). Registered only after the user turns desktop notifications on. */
const FALLBACK = { title: "Onyx Renders", body: "You have a new message.", url: "/dashboard/" };

const safeUrl = (url) => (typeof url === "string" && /^\/dashboard\/[A-Za-z0-9/_-]*$/.test(url) ? url : FALLBACK.url);

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {};
  }
  const title = typeof data.title === "string" && data.title.length <= 80 ? data.title : FALLBACK.title;
  const body = typeof data.body === "string" && data.body.length <= 200 ? data.body : FALLBACK.body;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: typeof data.tag === "string" ? data.tag.slice(0, 64) : undefined, // one per conversation
      renotify: false,
      icon: "/icons/onyx-192.png", // PNG: SVG notification icons aren't shown on Android
      data: { url: safeUrl(data.url) },
    })
  );
});

// Click diagnostics (Phase 4H-1): stage names and error TYPES only — never the link, notification
// text, ids or error messages — and only on a local test origin (127.0.0.1 / localhost, or the
// Mac-local HTTPS test name onyx-qa.test — ".test" is reserved, never a real site). On the live
// site nothing is logged. Visible in the browser's service-worker inspector.
const DIAG = ["127.0.0.1", "localhost", "onyx-qa.test"].includes(self.location.hostname);
const diag = (stage, result) => {
  if (DIAG) console.info("[onyx-push]", stage, result);
};
const errName = (e) => (e && typeof e.name === "string" && /^[A-Za-z]{1,40}$/.test(e.name) ? e.name : "Error");

// One chat tab, however often notifications are clicked (Phase 4J):
// - clicks are handled ONE AT A TIME, in order (a queue in this worker), so several rapid clicks —
//   or clicks on several notifications — can never race each other into several new windows;
// - an Onyx tab already showing the chat is only focused (not reloaded); another open Onyx
//   dashboard tab is focused and moved to the chat — navigate() when this worker controls it,
//   otherwise the page is asked to move itself (postMessage; dashboard pages listen for it);
// - after a new window was requested, further clicks for REUSE_MS never request another one:
//   they reuse that window once the browser reports it, or do nothing while it is still opening;
// - a click that waits too long for the one before it (QUEUE_WAIT_MS) still runs, but the recent-
//   open rule above still prevents a second window.
// Kept in memory only (this worker instance): a window id and a time — no tokens, no message
// text, no endpoints. If the browser stops the worker between clicks, the opened tab is by then a
// normal client and is found by matchAll. Browsers may still create windows outside the worker's
// control (e.g. their own handling of a click); those cannot be prevented here.
const REUSE_MS = 15000;
const QUEUE_WAIT_MS = 8000;
let queue = Promise.resolve();
let recentOpen = null; // { at: ms, id: window client id | null }

const pathOf = (url) => {
  try {
    const u = new URL(url);
    return u.origin === self.location.origin ? u.pathname : null;
  } catch {
    return null;
  }
};
const isDashboard = (w) => typeof w.url === "string" && w.url.startsWith(self.location.origin + "/dashboard/");

// Opens the chat in a new window (at most once per REUSE_MS). Never rejects.
async function openNew(target) {
  diag("branch", "new-window");
  recentOpen = { at: Date.now(), id: null }; // set BEFORE asking: a slow open still blocks repeats
  try {
    const win = await self.clients.openWindow(target);
    diag("openWindow", win ? "ok" : "no-client");
    if (win && recentOpen) recentOpen.id = win.id || null;
    return win;
  } catch (e) {
    diag("openWindow", `rejected:${errName(e)}`);
    return null;
  }
}

// Focus an existing Onyx tab and make it show `target`. Returns the client, or null if not possible.
async function reuse(client, target) {
  let focused = client;
  try {
    focused = (await client.focus()) || client;
    diag("focus", "ok");
  } catch (e) {
    diag("focus", `rejected:${errName(e)}`); // no user gesture any more, etc. — the tab still exists
  }
  if (pathOf(focused.url) === pathOf(target)) return focused; // already there: no reload, no new read
  if (typeof focused.navigate === "function") {
    try {
      const navigated = await focused.navigate(target);
      diag("navigate", navigated ? "ok" : "no-client");
      if (navigated) return navigated;
    } catch (e) {
      diag("navigate", `rejected:${errName(e)}`);
    }
  } else diag("navigate", "unavailable");
  // Not controlled by this worker (or navigate failed): ask the page to move itself.
  try {
    focused.postMessage({ type: "onyx-open", path: pathOf(target) });
    diag("message", "sent");
    return focused;
  } catch (e) {
    diag("message", `rejected:${errName(e)}`);
    return null;
  }
}

async function handleClick(target) {
  let wins;
  try {
    wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  } catch (e) {
    diag("matchAll", `rejected:${errName(e)}`);
    return null; // as before: nothing is opened when the windows can't be listed
  }
  const tabs = (wins || []).filter(isDashboard);
  const exact = tabs.find((w) => pathOf(w.url) === pathOf(target));
  if (exact) {
    diag("branch", "existing-chat-tab");
    return reuse(exact, target);
  }
  const recent = recentOpen && Date.now() - recentOpen.at < REUSE_MS ? recentOpen : null;
  if (recent) {
    let opened = null;
    if (recent.id) {
      try {
        opened = (await self.clients.get(recent.id)) || null;
      } catch {
        opened = null;
      }
    }
    if (opened) {
      diag("branch", "recent-window");
      return reuse(opened, target);
    }
    if (!tabs.length) {
      diag("branch", "still-opening"); // a window was just requested: never request a second one
      return null;
    }
  }
  if (tabs.length) {
    diag("branch", "existing-client");
    const reused = await reuse(tabs[0], target);
    if (reused) return reused;
    if (recent) return null;
  }
  return openNew(target);
}

self.addEventListener("notificationclick", (event) => {
  diag("click", "received");
  event.notification.close();
  const target = new URL(safeUrl(event.notification.data && event.notification.data.url), self.location.origin).href;
  const previous = queue;
  const waitTurn = Promise.race([previous, new Promise((r) => setTimeout(r, QUEUE_WAIT_MS))]);
  const mine = waitTurn.then(() => handleClick(target)).catch(() => null);
  queue = mine.then(() => undefined);
  event.waitUntil(mine.then((win) => diag("click", win ? "done" : "no-window")));
});
