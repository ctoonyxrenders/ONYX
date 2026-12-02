// MOCKED tests of POST /api/proposal: the real route code runs in-process, but the backend is
// a FAKE (stubs.mjs) and SMTP is a local STUB. Signatures and payloads are still checked with the
// real backend code when the backend repo is next to this one. No real email, no database.
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { startSmtpStub, startFakeBackend, header, attachment, backend, backendAvailable } from "./stubs.mjs";

const SECRET = crypto.randomBytes(32).toString("hex");
let smtp, fake, POST;

const validBrief = (over = {}) => ({
  role: "Architect", project: "Residential", svc: ["vis"], goal: "Win the commission or pitch", stage: "Early idea",
  when: "Two to four weeks", cur: "USD", band: 2, qty: {}, touched: false, name: "Test Client", email: "client@example.com",
  company: "", loc: "", dial: "+1", phone: "", notes: "", ...over,
});
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(200, 32)]);

function request({ brief = validBrief(), submissionId = crypto.randomUUID(), headers = {}, startedAt = Date.now() - 10_000, website = "", files = [] } = {}) {
  const fd = new FormData();
  fd.append("brief", JSON.stringify(brief));
  fd.append("submissionId", submissionId);
  fd.append("startedAt", String(startedAt));
  fd.append("website", website);
  for (const f of files) fd.append("files", new Blob([f.data], { type: f.type }), f.name);
  return new Request("http://localhost:3000/api/proposal", { method: "POST", body: fd, headers });
}
const call = async (opts) => {
  const res = await POST(request(opts));
  return { status: res.status, body: await res.json() };
};
const mailsTo = (addr) => smtp.state.messages.filter((m) => m.to.includes(addr));

test.before(async () => {
  smtp = await startSmtpStub();
  fake = await startFakeBackend(SECRET);
  Object.assign(process.env, {
    EMAIL_USER: "inquiries@onyxrenders.com",
    EMAIL_PASSWORD: "stub-password",
    EMAIL_HOST: "127.0.0.1",
    EMAIL_PORT: String(smtp.port),
    PROPOSAL_INGEST_SECRET: SECRET,
    BACKEND_INTERNAL_URL: fake.url,
    PROPOSAL_BACKEND_TIMEOUT_MS: "800",
  });
  delete process.env.CLIENT_IP_SOURCE;
  delete process.env.VERCEL;
  ({ POST } = await import("../../src/app/api/proposal/route.ts"));
});
test.after(() => {
  smtp.close();
  fake.close();
});
test.beforeEach(() => {
  smtp.state.messages.length = 0;
  smtp.state.reject = () => false;
  fake.state.mode = "ok";
  fake.state.calls.length = 0;
  fake.state.nonces.length = 0;
  process.env.BACKEND_INTERNAL_URL = fake.url;
  process.env.PROPOSAL_INGEST_SECRET = SECRET;
});

test("W1 normal: saved first, each email once with a stable Message-ID, results reported; response contract unchanged", async () => {
  const id = crypto.randomUUID();
  const r = await call({ submissionId: id, files: [{ name: "plan.pdf", type: "application/pdf", data: PDF }] });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.body).sort(), ["ok", "ref"]);
  assert.equal(r.body.ok, true);
  assert.match(r.body.ref, /^ONX-1\d{4}$/);
  const studio = mailsTo("inquiries@onyxrenders.com");
  const client = mailsTo("client@example.com");
  assert.equal(studio.length, 1);
  assert.equal(client.length, 1);
  assert.equal(header(studio[0].raw, "Message-ID"), `<${r.body.ref}.studio@onyxrenders.com>`);
  assert.equal(header(client[0].raw, "Message-ID"), `<${r.body.ref}.confirm@onyxrenders.com>`);
  assert.ok(header(studio[0].raw, "Subject").startsWith(`New proposal brief ${r.body.ref}`));
  assert.ok(studio[0].raw.includes("plan.pdf"));
  const rec = fake.state.store.get(id);
  assert.deepEqual([rec.studio, rec.confirm], ["sent", "sent"]);
  assert.deepEqual(rec.payload.attachments, [{ filename: "plan.pdf", size: PDF.length, mime: "application/pdf" }]);
});

test("W2 duplicate submissions (sequential and concurrent) send each email once", async () => {
  const id = crypto.randomUUID();
  const a = await call({ submissionId: id });
  const b = await call({ submissionId: id });
  assert.equal(b.body.ref, a.body.ref);
  const id2 = crypto.randomUUID();
  const [c, d] = await Promise.all([call({ submissionId: id2 }), call({ submissionId: id2 })]);
  assert.equal(c.body.ref, d.body.ref);
  assert.equal(mailsTo("inquiries@onyxrenders.com").length, 2);
  assert.equal(mailsTo("client@example.com").length, 2);
});

test("W3 backend down: flagged fallback email with an importable JSON copy; a double click does not resend", async () => {
  process.env.BACKEND_INTERNAL_URL = "http://127.0.0.1:9"; // nothing listens there
  const id = crypto.randomUUID();
  const r = await call({ submissionId: id });
  assert.equal(r.status, 200);
  const fbRef = "ONX-F-" + id.replace(/-/g, "").slice(0, 8).toUpperCase();
  assert.equal(r.body.ref, fbRef);
  const studio = mailsTo("inquiries@onyxrenders.com");
  assert.equal(studio.length, 1);
  assert.ok(header(studio[0].raw, "Subject").startsWith(`[NOT SAVED] New proposal brief ${fbRef}`));
  const file = JSON.parse(attachment(studio[0].raw, `brief-${fbRef}.json`));
  assert.deepEqual(file.fallback, { ref: fbRef, studioSent: true, confirmSent: false });
  assert.equal(file.submissionId, id);
  if (backend) assert.equal(backend.schemas.validate(backend.schemas.importSchema, file).error, undefined, "the import script accepts this file");
  assert.equal(mailsTo("client@example.com").length, 1);
  const again = await call({ submissionId: id });
  assert.equal(again.body.ref, fbRef);
  assert.equal(smtp.state.messages.length, 2, "no second fallback email");
});

test("W4 backend hangs: falls back after the timeout (no retry on timeout)", async () => {
  fake.state.mode = "hang";
  const t0 = Date.now();
  const r = await call();
  assert.equal(r.status, 200);
  assert.match(r.body.ref, /^ONX-F-/);
  assert.ok(Date.now() - t0 < 5000, "bounded by the timeout");
  assert.equal(fake.state.calls.length, 1);
});

test("W5 backend up, studio email fails: success (stored), failure reported for recovery", async () => {
  smtp.state.reject = (addr) => addr === "inquiries@onyxrenders.com";
  const id = crypto.randomUUID();
  const r = await call({ submissionId: id });
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  const rec = fake.state.store.get(id);
  assert.deepEqual([rec.studio, rec.confirm], ["failed", "sent"]);
});

test("W6 backend down AND studio email fails: 502, and no client confirmation", async () => {
  process.env.BACKEND_INTERNAL_URL = "http://127.0.0.1:9";
  smtp.state.reject = (addr) => addr === "inquiries@onyxrenders.com";
  const r = await call();
  assert.equal(r.status, 502);
  assert.deepEqual(r.body, { ok: false, error: "We could not send your brief. Please try again." });
  assert.equal(mailsTo("client@example.com").length, 0);
});

test("W7 same id, changed content: 409 with the stored reference, no email", async () => {
  const id = crypto.randomUUID();
  const a = await call({ submissionId: id });
  smtp.state.messages.length = 0;
  const b = await call({ submissionId: id, brief: validBrief({ notes: "changed" }) });
  assert.equal(b.status, 409);
  assert.equal(b.body.ok, false);
  assert.ok(b.body.error.includes(a.body.ref));
  assert.equal(smtp.state.messages.length, 0);
});

test("W8 existing protections still apply before any backend call", async () => {
  const ip = () => `203.0.113.${Math.floor(Math.random() * 250) + 1}`;
  assert.equal((await POST(request({ headers: { origin: "https://evil.example", host: "localhost:3000" } }))).status, 403);
  assert.equal((await POST(request({ headers: { "content-length": String(10 * 1024 * 1024) } }))).status, 413);
  const hp = await call({ website: "http://spam" });
  assert.deepEqual(hp.body, { ok: true, ref: "ONX-0000" });
  const fast = await call({ startedAt: Date.now() - 1000 });
  assert.deepEqual(fast.body, { ok: true, ref: "ONX-0000" });
  assert.equal((await call({ brief: validBrief({ role: "Hacker" }) })).status, 400);
  assert.equal((await call({ files: [{ name: "x.pdf", type: "application/pdf", data: Buffer.from("<html>") }] })).status, 400);
  assert.equal(fake.state.calls.length, 0, "none of these reached the backend");
  assert.equal(smtp.state.messages.length, 0);

  process.env.CLIENT_IP_SOURCE = "xff-hops:1";
  try {
    const visitor = ip();
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(request({ headers: { "x-forwarded-for": `1.1.1.1, ${visitor}` } }))).status);
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
    // a spoofed left-most entry does not give a fresh budget
    assert.equal((await POST(request({ headers: { "x-forwarded-for": `9.9.9.9, ${visitor}` } }))).status, 429);
  } finally {
    delete process.env.CLIENT_IP_SOURCE;
  }
});

test("W9 backend rate limit and unexpected backend states", async () => {
  fake.state.mode = "429";
  assert.equal((await call()).status, 429);
  fake.state.mode = "500";
  const r = await call();
  assert.equal(r.status, 200);
  assert.match(r.body.ref, /^ONX-F-/, "an unexpected backend error never loses the brief");
  fake.state.mode = "503";
  smtp.state.messages.length = 0;
  fake.state.calls.length = 0;
  fake.state.nonces.length = 0;
  const s = await call();
  assert.match(s.body.ref, /^ONX-F-/);
  assert.equal(fake.state.calls.length, 2, "503 is retried once, then fallback");
});

test("W10 result callback fails: the visitor still gets success", async () => {
  fake.state.mode = "callback500";
  const r = await call();
  assert.equal(r.status, 200);
  assert.match(r.body.ref, /^ONX-1\d{4}$/);
});

test("W11 website secret missing: fallback, nothing sent unsigned", async () => {
  delete process.env.PROPOSAL_INGEST_SECRET;
  const r = await call();
  assert.match(r.body.ref, /^ONX-F-/);
  assert.equal(fake.state.calls.length, 0);
});

test("W12 old cached page without a submission id still works (server assigns one)", async () => {
  const fd = new FormData();
  fd.append("brief", JSON.stringify(validBrief()));
  fd.append("startedAt", String(Date.now() - 10_000));
  fd.append("website", "");
  fd.append("ref", "ONX-1234");
  const res = await POST(new Request("http://localhost:3000/api/proposal", { method: "POST", body: fd }));
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.match(body.ref, /^ONX-1\d{4}$/, "the browser's old ref is ignored");
});

test("W13 survey lists match the backend's lists", { skip: !backendAvailable && "backend repo not found next to this one" }, async () => {
  const d = await import("../../src/app/request-a-proposal/_lib/data.ts");
  const L = backend.lists;
  assert.deepEqual(L.ROLES, d.ROLE.map((o) => o.v));
  assert.deepEqual(L.STAGES, d.STAGE.map((o) => o.v));
  assert.deepEqual(L.TIMINGS, d.WHEN.map((o) => o.v));
  assert.deepEqual(L.CURRENCIES, Object.keys(d.CUR));
  assert.deepEqual(L.SERVICES, Object.keys(d.SVC));
  assert.deepEqual(L.DIALS, d.DIAL.map((x) => x[0]));
  assert.deepEqual(L.MINQ, d.MINQ);
  assert.deepEqual(L.MAXQ, d.MAXQ);
  assert.deepEqual(L.LIMITS, d.LIMITS);
  assert.equal(L.ATTACH.maxFiles, d.ATTACH.maxFiles);
  assert.equal(L.ATTACH.maxTotalBytes, d.ATTACH.maxTotalBytes);
});

test("W14 signatures and payloads are checked with the real backend code", { skip: !backendAvailable && "backend repo not found" }, async () => {
  const before = fake.state.store.size;
  process.env.PROPOSAL_INGEST_SECRET = crypto.randomBytes(32).toString("hex"); // website and backend disagree
  const r = await call();
  assert.match(r.body.ref, /^ONX-F-/, "a 401 from the backend leads to the fallback");
  assert.equal(fake.state.store.size, before);
});

test("W15 every signed request carries a fresh 32-hex nonce; concurrent identical briefs are not mistaken for replays", async () => {
  fake.state.nonces.length = 0;
  const id = crypto.randomUUID();
  const rs = await Promise.all(Array.from({ length: 5 }, () => call({ submissionId: id })));
  assert.ok(rs.every((r) => r.status === 200 && /^ONX-1\d{4}$/.test(r.body.ref)), JSON.stringify(rs.map((r) => r.body.ref)));
  assert.equal(new Set(rs.map((r) => r.body.ref)).size, 1);
  assert.ok(fake.state.nonces.length >= 5);
  assert.ok(fake.state.nonces.every((n) => /^[0-9a-f]{32}$/.test(n)));
  assert.equal(new Set(fake.state.nonces).size, fake.state.nonces.length, "no nonce is ever reused");
  assert.equal(mailsTo("inquiries@onyxrenders.com").length, 1, "still one studio email");
});
