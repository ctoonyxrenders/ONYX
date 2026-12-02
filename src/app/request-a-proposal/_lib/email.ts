// Builds the studio email (full brief) and the visitor's confirmation email.
// Every visitor-supplied value is HTML-escaped. The confirmation only repeats the visitor's own
// name plus answers chosen from fixed lists, so the form cannot be used to send arbitrary text
// to someone else's inbox.

import { escapeHtml as e } from "@/lib/escapeHtml";
import { CUR, RUSH_WHEN, STUDENT_PCT, SVC, UNIT, bandText, fit, plural, quantities, roleLabel } from "./data";
import type { CleanBrief } from "./validate";


export function summarize(b: CleanBrief) {
  const student = b.role === "Student";
  const rush = b.when === RUSH_WHEN;
  const q = quantities(b);
  const f = fit(b.svc, q, b.band, rush);
  return {
    who: roleLabel(b.role),
    scope: b.svc.map((k) => ({ key: k, name: SVC[k].v, qty: plural(q[k], UNIT[k]) })),
    budget: `${bandText(b.cur, b.band, student)} (${CUR[b.cur].name})`,
    fit: f[1],
    rush,
    student,
  };
}

// Studio email — site palette and font; table layout so it holds together in every mail client.
const BRAND = "#114046", INK = "#1E2A2E", MUTED = "#5C696D", LINE = "#C9CFD1", TINT = "#F1F2F3", RUSH = "#B4502F";
const FONT = "'Century Gothic',CenturyGothic,AppleGothic,Arial,sans-serif";
const cap = (t: string) => `<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}">${t}</div>`;
const tile = (k: string, main: string, sub: string, first = false) =>
  `<td width="33%" valign="top" style="padding:14px 16px;${first ? "" : `border-left:1px solid ${LINE};`}">${cap(k)}<div style="margin-top:6px;font-size:15px;color:${INK}">${main}</div><div style="font-size:13px;color:${MUTED}">${sub}</div></td>`;
const line = (l: string, r: string) =>
  `<tr><td style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:14px;color:${INK}">${l}</td><td align="right" style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:14px;color:${MUTED}">${r}</td></tr>`;
const fact = (k: string, v: string) =>
  `<tr><td valign="top" width="120" style="padding:5px 12px 5px 0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:${MUTED}">${k}</td><td style="padding:5px 0;font-size:14px;color:${INK}">${v}</td></tr>`;
const btn = (href: string, label: string, solid: boolean) =>
  `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;font-size:14px;text-decoration:none;border:1px solid ${BRAND};border-radius:999px;${solid ? `background:${BRAND};color:#fff` : `background:#fff;color:${BRAND}`}">${label}</a>`;

// Shared frame: thin brand line on top, reference left / logo right, plain footer under a rule.
export const LOGO_CID = "onyx-logo";
const head = (ref: string, date: string) =>
  `<tr><td style="padding:22px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  <td valign="middle" style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${MUTED}">${e(ref)} · ${e(date)}</td>
  <td align="right" valign="middle" width="56"><img src="cid:${LOGO_CID}" width="52" height="52" alt="Onyx Renders" style="display:block;border:0"></td></tr></table></td></tr>`;
const foot = (k1: string, v1: string, k2: string, v2: string) =>
  `<tr><td style="padding:0 28px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE}"><tr>
  <td valign="top" style="padding:16px 16px 0 0">${cap(k1)}<div style="margin-top:4px;font-size:14px;color:${INK}">${v1}</div></td>
  <td valign="top" width="40%" style="padding-top:16px">${cap(k2)}<div style="margin-top:4px;font-size:14px;color:${INK}">${v2}</div></td></tr></table></td></tr>`;

function studioHtml(b: CleanBrief, s: ReturnType<typeof summarize>, ref: string, date: string, files: string[], phone: string, notSaved: boolean) {
  const first = b.name.split(/\s+/)[0];
  const role = b.role.toLowerCase();
  const scopeLine =
    s.scope.length === 1 ? `${s.scope[0].name.toLowerCase()} (${s.scope[0].qty})`
    : s.scope.length === 2 ? s.scope.map((x) => `${x.name.toLowerCase()} (${x.qty})`).join(" and ")
    : `${s.scope.length} services`;
  const due = new Date(Date.now() + (s.rush ? 4 : 24) * 3600e3).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const sym = CUR[b.cur].sym;
  const budget = s.budget.split(" (")[0].replace(sym + " ", sym.length === 1 ? sym : sym + " ");
  const replyHref = `mailto:${e(b.email)}?subject=${encodeURIComponent(`Your Onyx Renders proposal — ${ref}`)}`;

  return `<div style="margin:0;padding:24px 12px;background:${TINT};font-family:${FONT};color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fff;border-collapse:collapse;border-top:4px solid ${BRAND}">
${head(ref, date)}
<tr><td style="padding:26px 28px 6px">
  ${notSaved ? `<div style="margin:0 0 16px;padding:12px 14px;border-left:3px solid ${RUSH};background:${TINT};font-size:13px;line-height:1.5;color:${INK}"><b style="color:${RUSH}">Not saved to the database.</b> The backend was unreachable when this brief arrived. Import the attached <b>brief-${e(ref)}.json</b> with <i>npm run proposals:import</i> so it appears in the dashboard.</div>` : ""}
  ${cap("New proposal brief")}
  <div style="margin:10px 0 8px;font-size:21px;line-height:1.35;color:${INK}"><b>${e(b.name)}</b>, ${/^[aeiou]/.test(role) ? "an" : "a"} ${e(role)}, needs ${e(scopeLine)} — <b style="color:${s.rush ? RUSH : BRAND}">${e(b.when.toLowerCase())}</b>.</div>
  <div style="font-size:14px;line-height:1.5;color:${MUTED}">${e(b.project)} · ${e(b.stage.toLowerCase())}. Purpose: “${e(b.goal)}”.</div>
</td></tr>
<tr><td style="padding:18px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${TINT};border-collapse:collapse"><tr>
  ${tile("Budget", e(budget), `${e(CUR[b.cur].name)}${s.student ? ` · student −${STUDENT_PCT}%` : ""}`, true)}
  ${tile("Timing", s.rush ? `<span style="color:${RUSH}">${e(b.when)}</span>` : e(b.when), s.rush ? "Rush · +35% applies" : "Standard schedule")}
  ${tile("Fit", e(s.fit.split(" — ")[0]), s.fit.includes(" — ") ? e(s.fit.split(" — ")[1]) : "for the stated budget")}
</tr></table></td></tr>
<tr><td style="padding:6px 28px 0">${cap("Scope requested")}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;border-collapse:collapse;border-top:1px solid ${LINE}">${s.scope.map((x) => line(e(x.name), e(x.qty))).join("")}</table></td></tr>
<tr><td style="padding:22px 28px 0">${cap("The brief")}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;border-collapse:collapse">${[
    fact("Role", e(s.who)),
    fact("Project", e(b.project)),
    fact("Purpose", e(b.goal)),
    fact("Stage", e(b.stage)),
    fact("Company", b.company ? e(b.company) : `<span style="color:${MUTED}">Not given</span>`),
    fact("Location", b.loc ? e(b.loc) : `<span style="color:${MUTED}">Not given</span>`),
    fact("Drawings", files.length ? files.map(e).join("<br>") : `None attached <span style="color:${MUTED}">— ask for plans and drawings</span>`),
  ].join("")}</table></td></tr>
${b.notes ? `<tr><td style="padding:18px 28px 0">${cap("Message")}<div style="margin-top:8px;padding:12px 14px;border-left:3px solid ${BRAND};background:${TINT};font-size:14px;line-height:1.5;color:${INK}">${e(b.notes).replace(/\n/g, "<br>")}</div></td></tr>` : ""}
<tr><td style="padding:22px 28px 26px"><div style="border-top:1px solid ${LINE};padding-top:18px;font-size:15px;color:${INK}">${e(b.name)}</div>
  <div style="font-size:14px"><a href="mailto:${e(b.email)}" style="color:${BRAND}">${e(b.email)}</a></div>
  <div style="margin-bottom:16px;font-size:14px;color:${MUTED}">${phone ? e(phone) : "No phone given"}</div>
  ${btn(replyHref, `Reply to ${e(first)} →`, true)}${phone ? btn(`tel:${e(phone.replace(/[^\d+]/g, ""))}`, "Call", false) : ""}</td></tr>
${foot("Promised to the client", `${s.rush ? "A reply within a few hours — fixed date inside a week." : `Proposal priced in ${e(b.cur)} within 24 hours.`}`, "Reply before", `${e(due)}`)}
</table>
<p style="max-width:600px;margin:12px auto 0;font-size:12px;color:${MUTED};text-align:center">Sent from the website's Request a Proposal form. Replying to this email answers the client directly.</p>
</div>`;
}

// Client confirmation — same frame as the studio email. Repeats only the visitor's own name and
// answers picked from fixed lists, never free text, so it cannot carry someone else's message.
function confirmHtml(b: CleanBrief, s: ReturnType<typeof summarize>, ref: string, date: string) {
  const first = b.name.split(/\s+/)[0];
  const sym = CUR[b.cur].sym;
  const budget = s.budget.split(" (")[0].replace(sym + " ", sym.length === 1 ? sym : sym + " ");
  return `<div style="margin:0;padding:24px 12px;background:${TINT};font-family:${FONT};color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fff;border-collapse:collapse;border-top:4px solid ${BRAND}">
${head(ref, date)}
<tr><td style="padding:26px 28px 6px">
  ${cap("Brief received")}
  <div style="margin:10px 0 8px;font-size:21px;line-height:1.35;color:${INK}">Thank you, <b>${e(first)}</b> — your brief is with an architect.</div>
  <div style="font-size:14px;line-height:1.5;color:${MUTED}">A named architect is reading it now. ${s.rush ? "You have a fixed date inside a week, so expect a reply within a few hours." : `Your proposal, priced in ${e(CUR[b.cur].name)}, follows within 24 hours.`}</div>
</td></tr>
<tr><td style="padding:18px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${TINT};border-collapse:collapse"><tr>
  ${tile("Reference", e(ref), "Quote it in any reply", true)}
  ${tile("Timing", s.rush ? `<span style="color:${RUSH}">${e(b.when)}</span>` : e(b.when), s.rush ? "Rush · +35% applies" : "Standard schedule")}
  ${tile("Budget", e(budget), `${e(CUR[b.cur].name)}${s.student ? ` · student −${STUDENT_PCT}%` : ""}`)}
</tr></table></td></tr>
<tr><td style="padding:6px 28px 0">${cap("Scope requested")}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;border-collapse:collapse;border-top:1px solid ${LINE}">${s.scope.map((x) => line(e(x.name), e(x.qty))).join("")}</table></td></tr>
<tr><td style="padding:22px 28px 26px">${cap("Your brief")}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;border-collapse:collapse">${[
    fact("Project", e(b.project)),
    fact("Purpose", e(b.goal)),
    fact("Stage", e(b.stage)),
  ].join("")}</table>
  <div style="margin-top:18px;padding-top:16px;border-top:1px solid ${LINE};font-size:13px;line-height:1.5;color:${MUTED}">Your drawings are never shared, published or used as portfolio work without written permission.</div></td></tr>
${foot("What happens next", `${s.rush ? "A reply within a few hours." : "Your proposal within 24 hours."}`, "Questions", `Just reply to this email.`)}
</table>
<p style="max-width:600px;margin:12px auto 0;font-size:12px;color:${MUTED};text-align:center">If you did not send this request, you can ignore this email.</p>
</div>`;
}

// notSaved: the backend could not store the brief (fallback); the studio copy is flagged for import.
export function buildEmails(b: CleanBrief, ref: string, date: string, files: string[], { notSaved = false }: { notSaved?: boolean } = {}) {
  const s = summarize(b);
  const scopeText = s.scope.map((x) => `  - ${x.name}: ${x.qty}`).join("\n");
  const extras = [s.rush ? "Rush schedule (inside a week, +35%)" : "", s.student ? `Student rate (−${STUDENT_PCT}%)` : ""].filter(Boolean);
  const phone = b.phone ? `${b.dial === "other" ? "" : b.dial + " "}${b.phone}` : "";

  const studio = {
    subject: `${notSaved ? "[NOT SAVED] " : ""}New proposal brief ${ref} — ${s.who} · ${b.project}`,
    html: studioHtml(b, s, ref, date, files, phone, notSaved),
    text: [
      notSaved ? `NOT SAVED TO THE DATABASE — import the attached brief-${ref}.json (npm run proposals:import).\n` : "",
      `New proposal brief ${ref} (${date})`,
      `Name: ${b.name}`, `Email: ${b.email}`,
      b.company && `Company: ${b.company}`, phone && `Phone: ${phone}`, b.loc && `Location: ${b.loc}`,
      `Role: ${s.who}`, `Project: ${b.project}`, `Purpose: ${b.goal}`, `Stage: ${b.stage}`, `Timing: ${b.when}`,
      `Scope:\n${scopeText}`, extras.length ? `Notes: ${extras.join(" · ")}` : "",
      `Budget: ${s.budget}`, `Fit: ${s.fit}`,
      b.notes && `Message:\n${b.notes}`, files.length ? `Attached: ${files.join(", ")}` : "",
    ].filter(Boolean).join("\n"),
  };

  const confirm = {
    subject: `We've received your brief — ${ref}`,
    html: confirmHtml(b, s, ref, date),
    text: [
      `Hello ${b.name},`, "",
      "Thank you — a named architect is reading your brief now.",
      s.rush ? "You have a fixed date inside a week, so expect a reply within a few hours." : `Your proposal, priced in ${b.cur}, follows within 24 hours.`, "",
      `Reference: ${ref}`, `Project: ${b.project}`, `Purpose: ${b.goal}`, `Timing: ${b.when}`, `Scope:\n${scopeText}`, `Budget: ${s.budget}`, "",
      "If you did not send this request, you can ignore this email.",
    ].join("\n"),
  };
  return { studio, confirm };
}
