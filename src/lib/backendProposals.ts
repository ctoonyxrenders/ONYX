// Server-side client for the backend's signed proposal intake (/internal/proposals).
// Server-only: PROPOSAL_INGEST_SECRET and BACKEND_INTERNAL_URL are never NEXT_PUBLIC_.
//
// Each call signs "<timestamp>.<nonce>.<body>" with HMAC-SHA256. The nonce is 16 random bytes,
// new for every request (including retries), so two identical bodies signed in the same
// millisecond are still distinct requests, while the backend refuses an exact replay.

import crypto from "node:crypto";
import { SERVER_URI } from "@/constants/env";

const baseUrl = () => (process.env.BACKEND_INTERNAL_URL || SERVER_URI).replace(/\/+$/, "");
const secret = () => {
  const s = process.env.PROPOSAL_INGEST_SECRET || "";
  return s.length >= 32 ? s : null;
};
const timeoutMs = () => Number(process.env.PROPOSAL_BACKEND_TIMEOUT_MS) || 5000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type IngestPayload = {
  submissionId: string;
  brief: Record<string, unknown>;
  summary: { scope: { key: string; name: string; qty: string }[]; budget: string; fit: string; rush: boolean; student: boolean };
  attachments: { filename: string; size: number; mime: string }[];
  meta: { ipHash: string | null; userAgent: string; startedAt: number; submittedAt: number };
};

export type IngestResult =
  | { kind: "saved"; ref: string; created: boolean; claims: { claimId: string; studio: boolean; confirm: boolean } }
  | { kind: "conflict"; ref: string }
  | { kind: "rate_limited" }
  | { kind: "unavailable"; reason: string };

// Keyed hash of the visitor IP: stable per visitor, not reversible without the secret.
export function hashIp(ip: string | null): string | null {
  const s = secret();
  return s && ip ? crypto.createHmac("sha256", s).update("ip:" + ip).digest("hex") : null;
}

type PostResult = { sent: true; status: number; json: any } | { sent: false; reason: string; retryable: boolean };

async function signedPost(path: string, body: unknown, ms: number): Promise<PostResult> {
  const key = secret();
  if (!key) return { sent: false, reason: "not_configured", retryable: false };
  const raw = JSON.stringify(body);
  const ts = String(Date.now());
  const nonce = crypto.randomBytes(16).toString("hex");
  const sig = "sha256=" + crypto.createHmac("sha256", key).update(`${ts}.${nonce}.`).update(raw).digest("hex");
  try {
    const res = await fetch(baseUrl() + path, {
      method: "POST",
      headers: { "content-type": "application/json", "x-onyx-timestamp": ts, "x-onyx-nonce": nonce, "x-onyx-signature": sig },
      body: raw,
      signal: AbortSignal.timeout(ms),
      cache: "no-store",
      redirect: "error",
    });
    const json = await res.json().catch(() => null);
    return { sent: true, status: res.status, json };
  } catch (err: any) {
    const code = err?.cause?.code || "";
    // Only errors where the request certainly never reached the backend are safe to retry.
    const neverArrived = ["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"].includes(code);
    return { sent: false, reason: err?.name === "TimeoutError" ? "timeout" : code || "network", retryable: neverArrived };
  }
}

export async function ingestProposal(payload: IngestPayload): Promise<IngestResult> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await signedPost("/internal/proposals", payload, timeoutMs());
    if (!r.sent) {
      if (r.retryable && attempt === 0) {
        await sleep(300);
        continue;
      }
      return { kind: "unavailable", reason: r.reason };
    }
    const d = r.json?.data;
    if ((r.status === 200 || r.status === 201) && typeof d?.ref === "string" && d?.emailClaims && /^[0-9a-f]{32}$/.test(d.emailClaims.claimId)) {
      return { kind: "saved", ref: d.ref, created: !!d.created, claims: { claimId: d.emailClaims.claimId, studio: d.emailClaims.studio === true, confirm: d.emailClaims.confirm === true } };
    }
    if (r.status === 409 && typeof d?.ref === "string") return { kind: "conflict", ref: d.ref };
    if (r.status === 429) return { kind: "rate_limited" };
    // 502/503 mean the request was not processed (proxy could not reach the app, or intake is off).
    if ((r.status === 502 || r.status === 503) && attempt === 0) {
      await sleep(300);
      continue;
    }
    return { kind: "unavailable", reason: `status_${r.status}` };
  }
  return { kind: "unavailable", reason: "exhausted" };
}

type Outcome = { status: "sent" | "failed"; error?: string };

// Best effort. If every attempt fails, the claim's lease expires and the backend marks the
// email "unknown" (recoverable for the studio copy; admin-only for the client copy).
export async function reportEmailResult(submissionId: string, claimId: string, outcomes: { studio?: Outcome; confirm?: Outcome }) {
  for (const wait of [0, 300, 1000, 3000]) {
    if (wait) await sleep(wait);
    const r = await signedPost(`/internal/proposals/${submissionId}/email-result`, { claimId, ...outcomes }, 3000);
    if (r.sent && [200, 400, 404, 409].includes(r.status)) return r.status === 200;
  }
  return false;
}

export const fallbackRefFor = (submissionId: string) => "ONX-F-" + submissionId.replace(/-/g, "").slice(0, 8).toUpperCase();
