// Static check for sensitive logging. Finds every console.* call, splits its arguments, drops the
// text of string literals (keeping template ${…} expressions) and applies the rules below to the
// remaining code. Used by no-sensitive-logging.test.mjs; the same scanner lives in the backend repo
// (test/unit/_logScanner.js) — keep the two in sync.
import fs from "node:fs";
import path from "node:path";

const CALL_RE = /\bconsole\s*\.\s*(log|info|warn|error|debug|trace|dir|table)\s*\(/g;

const RULES = [
  // Secret-bearing names anywhere in the logged code (string-literal text is ignored).
  { id: "secret-name", re: /\b\w*(token|password|passwd|secret|cookie|authorization|jwt|apikey)\w*\b/i, why: "logs a token/password/secret/cookie value" },
  { id: "request-data", re: /\breq(uest)?\s*\.\s*(body|file|files|headers|cookies)\b/, why: "logs request data" },
  { id: "email", re: /(\.\s*email\b|\bemail\b)/i, why: "logs an email address" },
  { id: "response-data", re: /\.\s*data\b/, why: "logs response/request data" },
  { id: "error-text", re: /\b(err|error|e|ex|exception)\s*\.\s*(message|stack)\b/, why: "logs raw error text (use errorSummary)" },
];
// Whole-argument identifiers that are payloads or documents.
const PAYLOAD_NAMES = new Set(["body", "payload", "values", "data", "msg", "message", "messageToEmit", "inviteData", "user", "users", "req", "request", "res", "response", "info", "file", "files", "doc", "document", "form", "formData", "params", "project", "projects", "invoice", "client", "conversation"]);
// Whole-argument identifiers that are raw error objects.
const ERROR_NAMES = new Set(["err", "error", "e", "ex", "exception", "msgError"]);

// Remove /* */ and // comments without touching string contents.
function stripComments(src) {
  let out = "", i = 0, q = null;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (q) {
      out += c;
      if (c === "\\") { out += n ?? ""; i += 2; continue; }
      if (c === q) q = null;
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") { q = c; out += c; i++; continue; }
    if (c === "/" && n === "*") { const end = src.indexOf("*/", i + 2); const chunk = src.slice(i, end < 0 ? src.length : end + 2); out += chunk.replace(/[^\n]/g, " "); i += chunk.length; continue; }
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") { out += " "; i++; } continue; }
    out += c; i++;
  }
  return out;
}

// From the "(" at `start`, return { args: [raw…], end } splitting top-level commas.
function readArgs(src, start) {
  const args = [];
  let depth = 0, cur = "", i = start + 1;
  const stack = []; // string/template contexts
  for (; i < src.length; i++) {
    const c = src[i];
    const top = stack[stack.length - 1];
    if (top === "'" || top === '"') {
      cur += c;
      if (c === "\\") { cur += src[++i] ?? ""; continue; }
      if (c === top) stack.pop();
      continue;
    }
    if (top === "`") {
      cur += c;
      if (c === "\\") { cur += src[++i] ?? ""; continue; }
      if (c === "`") stack.pop();
      else if (c === "$" && src[i + 1] === "{") { cur += "{"; i++; stack.push("${"); }
      continue;
    }
    if (c === "'" || c === '"' || c === "`") { stack.push(c); cur += c; continue; }
    if (top === "${" && c === "}") { stack.pop(); cur += c; continue; }
    if (c === "(" || c === "[" || c === "{") { depth++; if (top === "${" && c === "{") stack.push("{"); cur += c; continue; }
    if (c === ")" || c === "]" || c === "}") {
      if (top === "{" && c === "}") stack.pop();
      if (depth === 0 && c === ")") { if (cur.trim()) args.push(cur); return { args, end: i }; }
      depth--; cur += c; continue;
    }
    if (c === "," && depth === 0 && !stack.length) { args.push(cur); cur = ""; continue; }
    cur += c;
  }
  return { args, end: i };
}

// Keep code, drop literal text: 'abc' → '', `a ${x} b` → `${x}`.
function codeOf(arg) {
  let out = "", i = 0;
  const stack = [];
  while (i < arg.length) {
    const c = arg[i];
    const top = stack[stack.length - 1];
    if (top === "'" || top === '"') { if (c === "\\") { i += 2; continue; } if (c === top) { stack.pop(); out += c; } i++; continue; }
    if (top === "`") {
      if (c === "\\") { i += 2; continue; }
      if (c === "`") { stack.pop(); out += c; i++; continue; }
      if (c === "$" && arg[i + 1] === "{") { stack.push("${"); out += " "; i += 2; continue; }
      i++; continue;
    }
    if (top === "${" && c === "}") { stack.pop(); out += " "; i++; continue; }
    if (c === "'" || c === '"' || c === "`") { stack.push(c); out += c; i++; continue; }
    if (c === "{" && top === "${") stack.push("{");
    if (c === "}" && top === "{") stack.pop();
    out += c; i++;
  }
  return out;
}

function checkArgs(args, { rawErrorsAllowed = false } = {}) {
  const problems = [];
  for (const raw of args) {
    const code = codeOf(raw).trim();
    for (const r of RULES) if (r.re.test(code)) problems.push(`${r.id}: ${r.why}`);
    if (/^[A-Za-z_$][\w$]*$/.test(code)) {
      if (PAYLOAD_NAMES.has(code)) problems.push(`payload: logs the whole "${code}" object`);
      if (ERROR_NAMES.has(code) && !rawErrorsAllowed) problems.push(`raw-error: logs the raw "${code}" object (use errorSummary)`);
    }
  }
  return problems;
}

// A reviewed exception is marked on the call's line with "// log-safe: <reason>" (reason required).
const EXEMPT_RE = /\/\/\s*log-safe:\s*\S.{4,}/;

function scanSource(src, opts) {
  const lines = src.split("\n");
  const clean = stripComments(src);
  const findings = [];
  let m;
  CALL_RE.lastIndex = 0;
  while ((m = CALL_RE.exec(clean))) {
    const open = m.index + m[0].length - 1;
    const { args, end } = readArgs(clean, open);
    const problems = checkArgs(args, opts);
    const line = clean.slice(0, m.index).split("\n").length;
    if (problems.length && !EXEMPT_RE.test(lines[line - 1] || "")) {
      findings.push({ line, call: src.slice(m.index, end + 1).replace(/\s+/g, " ").slice(0, 160), problems });
    }
    CALL_RE.lastIndex = end;
  }
  return findings;
}

function listFiles(dir, exts) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name.startsWith(".")) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listFiles(p, exts));
    else if (exts.includes(path.extname(ent.name))) out.push(p);
  }
  return out;
}

export { scanSource, listFiles, checkArgs, codeOf };
