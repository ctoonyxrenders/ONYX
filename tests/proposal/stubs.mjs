// Test doubles (NOT real services):
//  - startSmtpStub: a minimal local SMTP server that records messages and can reject recipients.
//  - startFakeBackend: an HTTP server imitating the backend intake API. It verifies signatures
//    and validates payloads with the REAL backend code (verifySignature, ingestSchema) when the
//    backend repo sits next to this one; idempotency/claims are a simplified in-memory imitation.
import net from "node:net";
import http from "node:http";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_DIR = path.resolve(here, "../../../Onyxrender-admin-dashboard-main");
export const backendAvailable = existsSync(path.join(BACKEND_DIR, "src/middlewares/verifyIngestSignature.js"));
export const backend = backendAvailable
  ? {
      verifySignature: require(path.join(BACKEND_DIR, "src/middlewares/verifyIngestSignature.js")).verifySignature,
      schemas: require(path.join(BACKEND_DIR, "src/validations/proposalSchemaValidate.js")),
      lists: require(path.join(BACKEND_DIR, "src/validations/proposalLists.js")),
    }
  : null;

/* ---------- SMTP stub ---------- */
export function startSmtpStub() {
  const state = { messages: [], reject: () => false };
  const server = net.createServer((sock) => {
    let buf = "";
    let inData = false;
    let from = "";
    let rcpt = [];
    const w = (s) => sock.write(s + "\r\n");
    w("220 stub ESMTP");
    sock.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      for (;;) {
        if (inData) {
          const end = buf.indexOf("\r\n.\r\n");
          if (end === -1) return;
          state.messages.push({ from, to: rcpt, raw: buf.slice(0, end) });
          buf = buf.slice(end + 5);
          inData = false;
          rcpt = [];
          w("250 OK queued");
          continue;
        }
        const i = buf.indexOf("\r\n");
        if (i === -1) return;
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        const cmd = line.split(" ")[0].toUpperCase();
        if (cmd === "EHLO") sock.write("250-stub\r\n250-AUTH PLAIN\r\n250 8BITMIME\r\n");
        else if (cmd === "HELO" || cmd === "NOOP" || cmd === "RSET") w("250 OK");
        else if (cmd === "AUTH") w("235 Authenticated");
        else if (cmd === "MAIL") (from = line), w("250 OK");
        else if (cmd === "RCPT") {
          const addr = (/<([^>]*)>/.exec(line) || [])[1] || "";
          if (state.reject(addr)) w("550 Mailbox unavailable");
          else rcpt.push(addr), w("250 OK");
        } else if (cmd === "DATA") (inData = true), w("354 End with <CR><LF>.<CR><LF>");
        else if (cmd === "QUIT") w("221 Bye"), sock.end();
        else w("502 Not implemented");
      }
    });
    sock.on("error", () => {});
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ state, port: server.address().port, close: () => server.close() })));
}

// Header value, with RFC 2047 encoded words decoded.
export function header(raw, name) {
  const head = raw.split(/\r\n\r\n/)[0].replace(/\r\n[ \t]+/g, " ");
  const m = new RegExp(`^${name}:\\s*(.*)$`, "im").exec(head);
  if (!m) return null;
  return m[1].replace(/=\?utf-8\?([bq])\?([^?]*)\?=\s*/gi, (_, enc, text) =>
    enc.toLowerCase() === "b"
      ? Buffer.from(text, "base64").toString("utf8")
      : Buffer.from(text.replace(/_/g, " ").replace(/=([0-9a-f]{2})/gi, (__, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8")
  );
}

// Decoded content of the MIME part whose headers mention `filename`.
export function attachment(raw, filename) {
  const parts = raw.split(/\r\n--[^\r\n]+\r\n/);
  const part = parts.find((p) => p.includes(`filename=${filename}`) || p.includes(`filename="${filename}"`));
  if (!part) return null;
  const [head, ...rest] = part.split(/\r\n\r\n/);
  const body = rest.join("\r\n\r\n").replace(/\r\n--[^\r\n]*--\s*$/, "");
  if (/content-transfer-encoding:\s*base64/i.test(head)) return Buffer.from(body.replace(/\s+/g, ""), "base64").toString("utf8");
  if (/content-transfer-encoding:\s*quoted-printable/i.test(head))
    return Buffer.from(body.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8");
  return body;
}

/* ---------- fake backend ---------- */
export function startFakeBackend(secret) {
  const state = {
    mode: "ok", // ok | hang | 429 | 503 | 500 | callback500
    calls: [],
    nonces: [],
    store: new Map(),
    results: [],
    seq: 10000,
  };
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      state.calls.push(req.url);
      const send = (status, message, data = null) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify({ success: status < 300, statusCode: status, message, data, meta: null }));
      };
      if (state.mode === "hang") return; // never answers
      if (backend) {
        const v = backend.verifySignature({ secret, timestamp: req.headers["x-onyx-timestamp"], nonce: req.headers["x-onyx-nonce"], signature: req.headers["x-onyx-signature"], rawBody: raw });
        if (!v.ok) return send(401, "Unauthorized");
        if (state.nonces.includes(req.headers["x-onyx-nonce"])) return send(409, "Replayed request");
      }
      state.nonces.push(req.headers["x-onyx-nonce"]);
      const body = JSON.parse(raw.toString("utf8"));
      if (req.url === "/internal/proposals") {
        if (state.mode === "429") return send(429, "Too many requests");
        if (state.mode === "503") return send(503, "Proposal intake is not configured");
        if (state.mode === "500") return send(500, "Internal error");
        if (backend) {
          const { error } = backend.schemas.validate(backend.schemas.ingestSchema, body);
          if (error) return send(400, error.details[0].message);
        }
        const hash = JSON.stringify(body.brief);
        let rec = state.store.get(body.submissionId);
        let created = false;
        if (!rec) {
          rec = { ref: "ONX-" + ++state.seq, hash, studio: "pending", confirm: "pending", payload: body };
          state.store.set(body.submissionId, rec);
          created = true;
        }
        if (rec.hash !== hash) return send(409, "different content", { ref: rec.ref });
        const claimId = Buffer.from(String(Math.random())).toString("hex").padEnd(32, "0").slice(0, 32);
        const claim = (k) => (["pending", "failed"].includes(rec[k]) ? ((rec[k] = "sending"), true) : false);
        return send(created ? 201 : 200, "ok", { ref: rec.ref, created, emailClaims: { claimId, studio: claim("studio"), confirm: claim("confirm") } });
      }
      const m = /^\/internal\/proposals\/([^/]+)\/email-result$/.exec(req.url);
      if (m) {
        if (state.mode === "callback500") return send(500, "Internal error");
        const rec = state.store.get(m[1]);
        if (!rec) return send(404, "not found");
        for (const k of ["studio", "confirm"]) if (body[k]) rec[k] = body[k].status;
        state.results.push({ submissionId: m[1], ...body });
        return send(200, "Recorded");
      }
      send(404, "not found");
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ state, url: `http://127.0.0.1:${server.address().port}`, close: () => (server.closeAllConnections(), server.close()) })));
}
