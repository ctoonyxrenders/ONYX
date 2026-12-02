// POST /api/proposal — receives a brief from the Request a Proposal survey.
// Checks, in order: same-site origin, request size, per-IP rate limit, spam traps,
// the brief itself (validated against the survey's own lists), then any attachments.
// Then: save to the backend (MongoDB, the source of truth) and send only the emails the
// backend has claimed for this request. If the backend is unreachable, the brief is emailed
// with a "[NOT SAVED]" flag and an importable JSON copy instead (fallback).
// Email delivery is at-least-once for the studio copy, never guaranteed exactly once.

import { createMailer } from "@/lib/mailer";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { clientIp } from "@/lib/clientIp";
import { fallbackRefFor, hashIp, ingestProposal, reportEmailResult, type IngestPayload } from "@/lib/backendProposals";
import { ATTACH } from "@/app/request-a-proposal/_lib/data";
import { checkAttachment, isSubmissionId, validateBrief } from "@/app/request-a-proposal/_lib/validate";
import { LOGO_PNG_BASE64 } from "@/app/request-a-proposal/_lib/logo";
import { LOGO_CID, buildEmails, summarize } from "@/app/request-a-proposal/_lib/email";

export const runtime = "nodejs";

const TO = "inquiries@onyxrenders.com";
const MAX_BODY = ATTACH.maxTotalBytes + 512 * 1024; // files plus room for the form fields
const MAX_BRIEF_CHARS = 20000;

// Best-effort, in-memory limit per IP (resets on restart; per server instance).
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  const h = hits.get(ip);
  if (!h || h.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  h.count += 1;
  return h.count > MAX_PER_WINDOW;
}

// Fallback emails already sent by this server instance (double clicks during a backend outage).
const FALLBACK_TTL_MS = 60 * 60 * 1000;
const recentFallbacks = new Map<string, number>();
function fallbackAlreadySent(id: string) {
  const now = Date.now();
  for (const [k, t] of recentFallbacks) if (now - t > FALLBACK_TTL_MS) recentFallbacks.delete(k);
  return recentFallbacks.has(id);
}

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
const TOO_MANY = "Too many briefs from this connection. Please try again later.";
const NOT_SENT = "We could not send your brief. Please try again.";

export async function POST(req: Request) {
  // Only accept submissions made from this site's own pages.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (!host || originHost !== host) return fail(403, "Forbidden");
  }

  const length = Number(req.headers.get("content-length") || 0);
  if (length > MAX_BODY) return fail(413, "Attachments are too large (4 MB in total).");

  // Only a platform-controlled header counts (see lib/clientIp). Without one, the per-visitor
  // limit is skipped here and the backend's global limit still applies.
  const ip = clientIp(req.headers);
  if (ip && rateLimited(ip)) return fail(429, TOO_MANY);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "Invalid request");
  }

  // Spam traps: a hidden field people never fill, and a minimum time spent on the form.
  const startedAt = Number(form.get("startedAt"));
  if (form.get("website") || !Number.isFinite(startedAt) || Date.now() - startedAt < 4000 || Date.now() - startedAt > 24 * 3600 * 1000) {
    return NextResponse.json({ ok: true, ref: "ONX-0000" }); // silently dropped
  }

  const rawBrief = form.get("brief");
  if (typeof rawBrief !== "string" || rawBrief.length > MAX_BRIEF_CHARS) return fail(400, "Invalid brief");
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBrief);
  } catch {
    return fail(400, "Invalid brief");
  }
  const result = validateBrief(parsed);
  if (!result.ok) return fail(400, result.error);
  const brief = result.brief;

  const files = form.getAll("files").filter((f): f is File => typeof f !== "string");
  if (files.length > ATTACH.maxFiles) return fail(400, `Please attach at most ${ATTACH.maxFiles} files.`);
  const total = files.reduce((a, f) => a + f.size, 0);
  if (total > ATTACH.maxTotalBytes) return fail(413, "Attachments are too large (4 MB in total).");
  const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  for (const f of files) {
    const content = Buffer.from(await f.arrayBuffer());
    const checked = checkAttachment(f.name, content);
    if (!checked.ok) return fail(400, "Only PDF, JPG, PNG or WEBP files can be attached.");
    attachments.push({ filename: checked.filename, content, contentType: checked.mime });
  }

  // One id per survey session, reused on retries, so a resubmission is recognised as the same brief.
  const sentId = form.get("submissionId");
  const submissionId = typeof sentId === "string" && isSubmissionId(sentId) ? sentId.toLowerCase() : crypto.randomUUID();
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;
  if (!emailUser || !emailPassword) {
    console.error("EMAIL_USER / EMAIL_PASSWORD are not configured.");
    return fail(500, "Email is not configured");
  }

  const s = summarize(brief);
  const payload: IngestPayload = {
    submissionId,
    brief: { ...brief },
    summary: { scope: s.scope, budget: s.budget, fit: s.fit, rush: s.rush, student: s.student },
    attachments: attachments.map((a) => ({ filename: a.filename, size: a.content.length, mime: a.contentType })),
    meta: {
      ipHash: hashIp(ip),
      userAgent: (req.headers.get("user-agent") || "").replace(/[\u0000-\u001F\u007F]/g, " ").slice(0, 200),
      startedAt,
      submittedAt: Date.now(),
    },
  };
  const saved = await ingestProposal(payload);
  if (saved.kind === "conflict") return fail(409, `This brief was already received as ${saved.ref}. To change it, reply to the confirmation email.`);
  if (saved.kind === "rate_limited") return fail(429, TOO_MANY);

  const transporter = createMailer(emailUser, emailPassword);
  const from = { name: "Onyx Renders", address: emailUser };
  const domain = (emailUser.split("@")[1] || "onyxrenders.com").toLowerCase();
  const logo = { filename: "onyx-renders.png", content: Buffer.from(LOGO_PNG_BASE64, "base64"), contentType: "image/png", cid: LOGO_CID, contentDisposition: "inline" as const };
  const send = async (opts: Parameters<typeof transporter.sendMail>[0]) => {
    try {
      await transporter.sendMail(opts);
      return { status: "sent" as const };
    } catch (err: any) {
      return { status: "failed" as const, error: String(err?.code || err?.name || "Error").slice(0, 40) };
    }
  };

  if (saved.kind === "saved") {
    const { ref, claims } = saved;
    const { studio, confirm } = buildEmails(brief, ref, date, attachments.map((a) => a.filename));
    const outcomes: { studio?: { status: "sent" | "failed"; error?: string }; confirm?: { status: "sent" | "failed"; error?: string } } = {};
    if (claims.studio) {
      outcomes.studio = await send({ from, to: TO, replyTo: brief.email, messageId: `<${ref}.studio@${domain}>`, subject: studio.subject, html: studio.html, text: studio.text, attachments: [logo, ...attachments] });
      if (outcomes.studio.status === "failed") console.error("Proposal studio email failed (stored, recoverable):", ref);
    }
    if (claims.confirm) {
      outcomes.confirm = await send({ from, to: brief.email, replyTo: TO, messageId: `<${ref}.confirm@${domain}>`, subject: confirm.subject, html: confirm.html, text: confirm.text, attachments: [logo] });
      if (outcomes.confirm.status === "failed") console.error("Proposal confirmation email failed:", ref);
    }
    if (outcomes.studio || outcomes.confirm) {
      const recorded = await reportEmailResult(submissionId, claims.claimId, outcomes);
      if (!recorded) console.error("Proposal email result not recorded; the backend will mark it unknown:", ref);
    }
    // Stored in MongoDB: the brief is safe even if an email failed (tracked and recoverable).
    return NextResponse.json({ ok: true, ref });
  }

  // Fallback: the backend did not store the brief. Email it, flagged, with an importable copy.
  const ref = fallbackRefFor(submissionId);
  console.error(`Proposal backend unavailable (${saved.reason}); using email fallback:`, ref);
  if (fallbackAlreadySent(submissionId)) return NextResponse.json({ ok: true, ref });
  const { studio, confirm } = buildEmails(brief, ref, date, attachments.map((a) => a.filename), { notSaved: true });
  const importFile = { ...payload, fallback: { ref, studioSent: true, confirmSent: false } };
  const json = { filename: `brief-${ref}.json`, content: Buffer.from(JSON.stringify(importFile, null, 2)), contentType: "application/json" };
  const studioSent = await send({ from, to: TO, replyTo: brief.email, messageId: `<${ref}.studio@${domain}>`, subject: studio.subject, html: studio.html, text: studio.text, attachments: [logo, json, ...attachments] });
  if (studioSent.status === "failed") {
    console.error("Proposal fallback email failed; nothing was stored:", ref);
    return fail(502, NOT_SENT);
  }
  recentFallbacks.set(submissionId, Date.now());
  const confirmSent = await send({ from, to: brief.email, replyTo: TO, messageId: `<${ref}.confirm@${domain}>`, subject: confirm.subject, html: confirm.html, text: confirm.text, attachments: [logo] });
  if (confirmSent.status === "failed") console.error("Proposal confirmation email failed:", ref);
  return NextResponse.json({ ok: true, ref });
}
