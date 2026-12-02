// Step 3B — the browser side of large uploads, offline: a fake server and a fake transport stand
// in for our API and the storage links. Covers progress, parallel parts, retries, expired links,
// interrupted uploads and resume, parts the server asks for again, cancellation, and the UI wiring
// in both dashboards.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LargeUpload, UploadHttpError, localResumeStore, sameFile } from "@/lib/largeUpload";
import { checkLargeFile, fileStatusLabel, formatBytes } from "@/lib/projectFiles";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const MB = 1024 * 1024;

/* ---------- fakes ---------- */

function fakeServer({ partSize = 1000 } = {}) {
  const uploads = new Map();
  let seq = 0;
  let linkGen = 0;
  const calls = [];
  const api = {
    async start(projectId, fileName, size) {
      calls.push("start");
      const id = `f${++seq}`;
      uploads.set(id, { size, partSize, partCount: Math.ceil(size / partSize), parts: new Map(), status: "pending" });
      return { id, partSize, partCount: Math.ceil(size / partSize) };
    },
    async partLinks(id, nums) {
      calls.push(`links:${nums.join(",")}`);
      const u = uploads.get(id);
      if (!u || u.status !== "pending") throw new UploadHttpError(409, "This upload is no longer in progress.");
      linkGen++;
      return nums.map((n) => ({ partNumber: n, url: `fake://${id}/${n}?gen=${linkGen}` }));
    },
    async status(id) {
      const u = uploads.get(id);
      return { status: u.status, size: u.size, partSize: u.partSize, partCount: u.partCount, uploadedParts: [...u.parts].map(([partNumber, b]) => ({ partNumber, size: b.size })) };
    },
    async complete(id) {
      calls.push("complete");
      const u = uploads.get(id);
      const missing = [];
      for (let n = 1; n <= u.partCount; n++) if (!u.parts.has(n)) missing.push(n);
      if (missing.length) throw new UploadHttpError(400, "Some parts are missing.", "incomplete", { missing, bad: [] });
      u.status = "uploaded";
      return { status: "uploaded" };
    },
    async cancel(id) {
      calls.push("cancel");
      uploads.get(id).status = "cancelled";
    },
  };
  return { api, uploads, calls };
}

// Transport: stores parts on the fake server; behaviour per call can be scripted.
function fakeTransport(server, { script = () => null, delay = 0 } = {}) {
  let live = 0;
  const t = { maxLive: 0, puts: [] };
  t.put = async (url, body, onProgress, signal) => {
    const [, id, n] = /^fake:\/\/(\w+)\/(\d+)/.exec(url);
    t.puts.push(Number(n));
    live++;
    t.maxLive = Math.max(t.maxLive, live);
    try {
      const outcome = script(Number(n), url, t.puts.filter((x) => x === Number(n)).length);
      onProgress(Math.floor(body.size / 2));
      await new Promise((r) => setTimeout(r, delay));
      if (signal.aborted) throw new UploadHttpError(0, "Cancelled");
      if (outcome) throw outcome;
      const u = server.uploads.get(id);
      if (u.status !== "pending") throw new UploadHttpError(404, "gone");
      u.parts.set(Number(n), body);
      onProgress(body.size);
    } finally {
      live--;
    }
  };
  return t;
}

const fileOf = (size, name = "tower.rvt") => new File([new Uint8Array(size).fill(7)], name, { lastModified: 1760000000000 });
const fast = { sleep: async () => {}, backoffMs: () => 0 };
const memStore = () => {
  const m = new Map();
  return localResumeStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
};

/* ---------- uploads ---------- */

test("uploads every part, a few at a time, with progress rising to 100%", async () => {
  const server = fakeServer();
  const t = fakeTransport(server, { delay: 2 });
  const store = memStore();
  const up = new LargeUpload(server.api, t.put, "p1", fileOf(9500), { ...fast, resumeStore: store });
  const seen = [];
  up.onChange((s) => seen.push(s.loaded));
  const final = await up.run();
  assert.equal(final.phase, "done");
  assert.equal(final.loaded, 9500);
  assert.equal(server.uploads.get("f1").parts.size, 10);
  assert.ok(t.maxLive <= 3 && t.maxLive > 1, `parallel parts: ${t.maxLive}`);
  assert.ok(seen.some((v) => v > 0 && v < 9500), "intermediate progress reported");
  assert.deepEqual(store.list("p1"), [], "nothing left to resume");
});

test("network and server errors are retried with pauses; other errors stop the upload with the server's message", async () => {
  const server = fakeServer();
  const sleeps = [];
  const flaky = fakeTransport(server, { script: (n, url, attempt) => (n === 2 && attempt <= 2 ? new UploadHttpError(attempt === 1 ? 0 : 503, "blip") : null) });
  const up = new LargeUpload(server.api, flaky.put, "p1", fileOf(3000), { sleep: async (ms) => sleeps.push(ms), backoffMs: (a) => a * 100 });
  assert.equal((await up.run()).phase, "done");
  assert.deepEqual(sleeps, [100, 200]);

  const server2 = fakeServer();
  const broken = fakeTransport(server2, { script: (n) => (n === 1 ? new UploadHttpError(400, "Bad part") : null) });
  const up2 = new LargeUpload(server2.api, broken.put, "p1", fileOf(3000), fast);
  const r2 = await up2.run();
  assert.equal(r2.phase, "failed");
  assert.equal(r2.error, "Bad part");
});

test("an expired link is replaced with a fresh one", async () => {
  const server = fakeServer();
  const t = fakeTransport(server, { script: (n, url) => (n === 1 && url.includes("gen=1") ? new UploadHttpError(403, "expired") : null) });
  const up = new LargeUpload(server.api, t.put, "p1", fileOf(2500), fast);
  assert.equal((await up.run()).phase, "done");
  assert.ok(server.calls.filter((c) => c.startsWith("links:")).length >= 2);
});

test("interrupted upload continues later from the stored parts (after choosing the same file again)", async () => {
  const server = fakeServer();
  const store = memStore();
  const dead = fakeTransport(server, { script: (n) => (n >= 4 ? new UploadHttpError(0, "offline") : null) });
  const file = fileOf(6000);
  const first = await new LargeUpload(server.api, dead.put, "p1", file, { ...fast, maxRetries: 2, resumeStore: store }).run();
  assert.equal(first.phase, "failed");
  const [rec] = store.list("p1");
  assert.equal(rec.fileId, first.fileId);
  assert.ok(sameFile(rec, file));
  assert.ok(!sameFile(rec, fileOf(6001)));
  const ok = fakeTransport(server);
  const second = new LargeUpload(server.api, ok.put, "p1", file, { ...fast, resumeStore: store }, rec.fileId);
  let firstProgress = null;
  second.onChange((s) => (firstProgress ??= s.loaded));
  assert.equal((await second.run()).phase, "done");
  assert.deepEqual([...new Set(ok.puts)].sort(), [4, 5, 6], "only the missing parts were sent");
  assert.equal(firstProgress, 3000, "progress starts from what was already stored");
  assert.equal(server.calls.filter((c) => c === "start").length, 1, "same upload, not a new one");
  assert.deepEqual(store.list("p1"), []);
});

test("parts the server reports missing are sent again before finishing", async () => {
  const server = fakeServer();
  let dropped = false;
  const t = fakeTransport(server);
  const put = async (url, body, onProgress, signal) => {
    await t.put(url, body, onProgress, signal);
    if (!dropped && url.includes("/2?")) {
      dropped = true;
      server.uploads.get("f1").parts.delete(2); // storage lost it
    }
  };
  const up = new LargeUpload(server.api, put, "p1", fileOf(3000), fast);
  assert.equal((await up.run()).phase, "done");
  assert.equal(t.puts.filter((n) => n === 2).length, 2);
});

test("a resume record for a different file starts a new upload instead", async () => {
  const server = fakeServer();
  const t = fakeTransport(server);
  await server.api.start("p1", "old.rvt", 5000);
  const up = new LargeUpload(server.api, t.put, "p1", fileOf(3000), fast, "f1");
  assert.equal((await up.run()).phase, "done");
  assert.equal(server.calls.filter((c) => c === "start").length, 2);
});

test("cancel stops transfers, tells the server, and forgets the upload", async () => {
  const server = fakeServer();
  const store = memStore();
  const t = fakeTransport(server, { delay: 20 });
  const up = new LargeUpload(server.api, t.put, "p1", fileOf(20000), { ...fast, resumeStore: store });
  const running = up.run();
  while (t.puts.length < 2) await new Promise((r) => setTimeout(r, 1));
  await up.cancel();
  const final = await running;
  assert.equal(final.phase, "cancelled");
  assert.ok(server.calls.includes("cancel"));
  assert.equal(server.uploads.get("f1").status, "cancelled");
  const sent = t.puts.length;
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(t.puts.length, sent, "nothing sent after cancelling");
  assert.deepEqual(store.list("p1"), []);
  assert.ok(!server.calls.includes("complete"));
});

test("resume storage failing (private mode) never breaks uploads", async () => {
  const angry = localResumeStore({ getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); }, removeItem: () => { throw new Error("denied"); } });
  assert.deepEqual(angry.list("p"), []);
  angry.save("p", { fileId: "x", name: "a", size: 1 });
  const server = fakeServer();
  const t = fakeTransport(server);
  assert.equal((await new LargeUpload(server.api, t.put, "p1", fileOf(1500), { ...fast, resumeStore: angry }).run()).phase, "done");
});

/* ---------- helpers and UI wiring ---------- */

test("pre-upload check matches the server's rules and wording", () => {
  const config = { enabled: true, types: ["dwg", "zip"], maxFileBytes: 1024 * MB, partSize: 16 * MB, clientsCanDelete: false, isAdmin: false };
  assert.equal(checkLargeFile({ name: "plan.DWG", size: 10 }, config), null);
  assert.equal(checkLargeFile({ name: "house.skp", size: 10 }, config), "This file type can't be uploaded here. Allowed: DWG, ZIP.");
  assert.equal(checkLargeFile({ name: "a.zip", size: 1024 * MB + 1 }, config), "The file is too large (maximum 1 GB per file).");
  assert.equal(checkLargeFile({ name: "a.zip", size: 0 }, config), "The file is empty or its size is invalid.");
  assert.equal(checkLargeFile({ name: "a.zip", size: 5 }, { ...config, enabled: false }), "Large file uploads aren't available yet.");
  assert.equal(formatBytes(1024 * MB), "1 GB");
  assert.equal(formatBytes(1536 * 1024), "1.5 MB");
  assert.deepEqual(fileStatusLabel("validating"), { label: "Checking", color: "gold" });
  assert.deepEqual(fileStatusLabel("clean"), { label: "Ready", color: "green" });
});

test("both dashboards show the Files section; it never exposes storage details", () => {
  assert.match(src("components/dashboard/admin/ViewEditProjectModal.tsx"), /<ProjectFiles projectId=\{project\._id\} \/>/);
  assert.match(src("components/dashboard/client/ProjectList.tsx"), /<ProjectFiles projectId=\{\(selectedRow\._id \|\| selectedRow\.id\) as string\} \/>/);
  const ui = src("components/dashboard/shared/ProjectFiles.tsx");
  assert.match(ui, /accept=\{accept\}/);
  assert.match(ui, /const accept = \(config\?\.types \|\| \[\]\)\.map\(\(t\) => `\.\$\{t\}`\)/, "picker offers only the enabled types");
  assert.match(ui, /disabled=\{!enabled\}/, "upload disabled until the server enables it");
  assert.match(ui, /scroll=\{\{ x: "max-content" \}\}/, "table usable on phones");
  assert.match(ui, /getDownloadLink\(f\.id\)/, "downloads use short-lived links on demand");
  assert.ok(!/incoming\/|files\/|uploadId|storageKey/.test(ui));
  const apiSrc = src("app/api/backend/files.ts");
  for (const route of ["/files/config", "/files/uploads", "/complete", "/parts", "/download", "/retry", "/quota"]) assert.ok(apiSrc.includes(route), route);
});
