// Server-side check of a submitted brief. Every choice must be one the survey actually offers
// for the chosen role; free-text fields are length-limited and stripped of control characters.

import {
  CUR, DIAL, EMAIL_RE, GOAL, LIMITS, MAXQ, MINQ, PHONE_RE, PROJECT, ROLE, STAGE, SVC_BY_ROLE, WHEN,
  type Brief,
} from "./data";

export type CleanBrief = Brief & { role: string; project: string; goal: string; stage: string; when: string; band: number };

// Drop control characters (keeps normal newlines/tabs in the notes field only).
const clean = (v: unknown, max: number, multiline = false): string | null => {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = (multiline ? v.replace(/[^\S\n\t ]|[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ") : v.replace(/[\u0000-\u001F\u007F]/g, " ")).trim();
  return s.length > max ? null : s;
};
const oneOf = (v: unknown, list: { v: string }[]) => (typeof v === "string" && list.some((o) => o.v === v) ? v : null);

export function validateBrief(raw: unknown): { ok: true; brief: CleanBrief } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, error: "Invalid brief" };
  const r = raw as Record<string, unknown>;

  const role = oneOf(r.role, ROLE);
  if (!role) return { ok: false, error: "Invalid role" };
  const project = oneOf(r.project, PROJECT[role]);
  if (!project) return { ok: false, error: "Invalid project" };
  const goal = oneOf(r.goal, GOAL[role]);
  if (!goal) return { ok: false, error: "Invalid goal" };
  const stage = oneOf(r.stage, STAGE);
  if (!stage) return { ok: false, error: "Invalid stage" };
  const when = oneOf(r.when, WHEN);
  if (!when) return { ok: false, error: "Invalid timing" };

  if (!Array.isArray(r.svc) || r.svc.length === 0 || r.svc.length > SVC_BY_ROLE[role].length) return { ok: false, error: "Invalid services" };
  const svc: string[] = [];
  for (const k of r.svc) {
    if (typeof k !== "string" || !SVC_BY_ROLE[role].includes(k) || svc.includes(k)) return { ok: false, error: "Invalid services" };
    svc.push(k);
  }

  if (typeof r.cur !== "string" || !Object.prototype.hasOwnProperty.call(CUR, r.cur)) return { ok: false, error: "Invalid currency" };
  const cur = r.cur;
  if (typeof r.band !== "number" || !Number.isInteger(r.band) || r.band < 0 || r.band > 4) return { ok: false, error: "Invalid budget" };
  const band = r.band;

  const touched = r.touched === true;
  const qty: Record<string, number> = {};
  if (r.qty !== undefined) {
    if (!r.qty || typeof r.qty !== "object" || Array.isArray(r.qty)) return { ok: false, error: "Invalid quantities" };
    for (const [k, n] of Object.entries(r.qty as Record<string, unknown>)) {
      if (!svc.includes(k)) continue; // quantities for unselected services are ignored
      if (typeof n !== "number" || !Number.isInteger(n) || n < MINQ[k] || n > MAXQ[k]) return { ok: false, error: "Invalid quantities" };
      qty[k] = n;
    }
  }

  const name = clean(r.name, LIMITS.name);
  if (!name) return { ok: false, error: "Please add your name" };
  const email = clean(r.email, LIMITS.email);
  if (!email || !EMAIL_RE.test(email)) return { ok: false, error: "Please check the email address" };
  const company = clean(r.company, LIMITS.company);
  const loc = clean(r.loc, LIMITS.loc);
  const phone = clean(r.phone, LIMITS.phone);
  const notes = clean(r.notes, LIMITS.notes, true);
  if (company === null || loc === null || notes === null) return { ok: false, error: "A field is too long" };
  if (phone === null || !PHONE_RE.test(phone)) return { ok: false, error: "Please check the phone number" };
  const dial = typeof r.dial === "string" && DIAL.some(([d]) => d === r.dial) ? r.dial : null;
  if (!dial) return { ok: false, error: "Invalid dialling code" };

  return { ok: true, brief: { role, project, svc, goal, stage, when, cur, band, qty, touched, name, email, company, loc, dial, phone, notes } };
}

/* Attachments: allowed type by extension AND by the file's first bytes. */
const MAGIC: Record<string, (b: Uint8Array) => boolean> = {
  pdf: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46, // %PDF
  png: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  webp: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
};
const TYPE_BY_EXT: Record<string, { kind: keyof typeof MAGIC; mime: string }> = {
  ".pdf": { kind: "pdf", mime: "application/pdf" },
  ".png": { kind: "png", mime: "image/png" },
  ".jpg": { kind: "jpg", mime: "image/jpeg" },
  ".jpeg": { kind: "jpg", mime: "image/jpeg" },
  ".webp": { kind: "webp", mime: "image/webp" },
};
export function checkAttachment(rawName: string, bytes: Uint8Array): { ok: true; filename: string; mime: string } | { ok: false } {
  const filename = rawName.split(/[\\/]/).pop() || ""; // never keep a folder part
  const dot = filename.lastIndexOf(".");
  const ext = dot >= 0 ? filename.slice(dot).toLowerCase() : "";
  const t = TYPE_BY_EXT[ext];
  if (!t || bytes.length === 0 || !MAGIC[t.kind](bytes)) return { ok: false };
  // Safe name: letters, digits, dot, dash, underscore, space; no paths; bounded length.
  const base = filename.slice(0, dot).replace(/[^A-Za-z0-9._\- ]+/g, "_").replace(/^[.\s]+/, "").slice(0, 80) || "file";
  return { ok: true, filename: base + ext, mime: t.mime };
}

/* Survey session id (UUID v4) used to recognise retries of the same brief. */
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isSubmissionId = (v: unknown): v is string => typeof v === "string" && UUID_V4.test(v);
