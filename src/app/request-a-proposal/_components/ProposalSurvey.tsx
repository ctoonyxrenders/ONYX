"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BODY, HEADING, LABEL, SMALL } from "@/components/shared/typography";
import {
  ATTACH, BAND_LABEL, BAND_RS, CUR, CUR_RS, DIAL, EMAIL_RE, GOAL, GOAL_RS, LIMITS, MAXQ, MINQ, PHONE_RE,
  PROJECT, PROJECT_RS, ROLE, ROLE_RS, RUSH_WHEN, STAGE, STAGE_RS, STEPS, STUDENT_PCT, SVC, SVC_BY_ROLE, SVC_RS,
  UNIT, WHEN, WHEN_RS, bandText, bandsFor, fit, plural, quantities, roleLabel, type Brief,
} from "../_lib/data";

const CALENDLY_URL = "https://calendly.com/awais-onyxrenders/30min";
const WHATSAPP_URL = "https://wa.me/15123255121";
const DRAFT_KEY = "onyx-proposal-draft";

const EMPTY: Brief = { role: null, project: null, svc: [], goal: null, stage: null, when: null, cur: "USD", band: null, qty: {}, touched: false, name: "", email: "", company: "", loc: "", dial: "+1", phone: "", notes: "" };

/* Site styles only (globals.css components + Tailwind); the layout follows the approved design. */
const COL = "max-w-[620px]";
const ERR = "text-[#B4502F]";
const MICRO = `${SMALL} uppercase tracking-[0.14em] text-secondary`;
const NOTE = `${SMALL} mt-5 ${COL} py-3.5 px-4 border-l-2 border-brand bg-white/60 text-secondary leading-relaxed [&_b]:font-bold [&_b]:text-black`;
const FIELD = "w-full bg-transparent border-0 border-b py-2 body-small outline-none focus:border-brand rounded-none";
const PANEL_LABEL = `${SMALL} uppercase tracking-[0.2em] text-white/60`;

/* Renders the fixed explanatory copy, whose only markup is <b>…</b>. */
function Rich({ html }: { html: string }) {
  return <>{html.split(/(<b>.*?<\/b>)/).map((part, k) => (part.startsWith("<b>") ? <b key={k}>{part.slice(3, -4)}</b> : part))}</>;
}

function Opt({ label, desc, tag, on, sq, onClick }: { label: string; desc?: string; tag?: string; on: boolean; sq?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className="group grid grid-cols-[22px_1fr] sm:grid-cols-[24px_1fr_auto] gap-3 sm:gap-4 items-center w-full py-3.5 px-0.5 text-left border-t border-light last:border-b transition-[padding] duration-200 hover:pl-2">
      <span aria-hidden="true" className={`grid place-items-center w-[19px] h-[19px] text-[0.6rem] border transition-colors ${sq ? "rounded-[3px]" : "rounded-full"} ${on ? "bg-[var(--color-brand)] border-brand text-white" : "border-light text-transparent group-hover:border-brand"}`}>✓</span>
      <span><span className={`block body-small ${on ? "font-bold" : ""}`}>{label}</span>{desc ? <span className={`block ${SMALL} text-secondary mt-0.5`}>{desc}</span> : null}</span>
      {tag ? <span className={`hidden sm:block ${SMALL} tracking-wider text-secondary whitespace-nowrap`}>{tag}</span> : <span className="hidden sm:block" />}
    </button>
  );
}

function Head({ n, lab, h, sub, multi }: { n: number; lab: string; h: string; sub: string; multi?: boolean }) {
  return (
    <>
      <div className={`${LABEL} mt-6 flex gap-3.5`}><span>Step <b className="text-brand font-bold">{n}</b> of {STEPS.length}</span><span>{lab}</span></div>
      <div className={`mt-auto pt-5 ${COL}`}>
        <h1 className={`${HEADING} md:text-4xl font-light leading-tight max-w-[22ch]`}>{h}</h1>
        <p className={`${BODY} text-secondary mt-3 max-w-[52ch]`}>{sub}</p>
        {multi ? <p className={`${MICRO} !text-brand mt-3`}>Select all that apply</p> : null}
      </div>
    </>
  );
}

const Opts = ({ children }: { children: ReactNode }) => <div className={`mt-5 grid ${COL}`}>{children}</div>;
const Rs = ({ html }: { html?: string }) => <div className={html ? NOTE : "hidden"} aria-live="polite">{html ? <Rich html={html} /> : null}</div>;

/* One line of the live proposal: status dot, label, optional "Edit" jump back to that question. */
function Sec({ label, filled, cur, onEdit, children }: { label: string; filled: boolean; cur: boolean; onEdit?: () => void; children: ReactNode }) {
  return (
    <div className={`group relative -mx-3 px-3 py-3 rounded border-b border-white/15 transition-colors ${cur ? "bg-white/10 shadow-[inset_3px_0_0_#fff]" : ""} ${onEdit ? "hover:bg-white/10 focus-within:bg-white/10" : ""}`}>
      <button type="button" onClick={onEdit} disabled={!onEdit} aria-label={onEdit ? `Edit ${label.toLowerCase()}` : undefined}
        className={`flex items-center gap-2.5 w-full mb-1.5 text-left ${onEdit ? "cursor-pointer" : "cursor-default"}`}>
        <span aria-hidden="true" className={`grid place-items-center w-[15px] h-[15px] flex-none rounded-full text-[0.55rem] leading-none transition-colors ${filled ? "bg-white text-brand" : cur ? "border border-white" : "border border-dashed border-white/50"}`}>{filled ? "✓" : ""}</span>
        <span className={PANEL_LABEL}>{label}</span>
        {onEdit ? <span aria-hidden="true" className={`ml-auto ${SMALL} uppercase tracking-[0.12em] text-white opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-90 transition-opacity`}>Edit</span> : null}
      </button>
      <div className={`body-small leading-snug ${filled ? "" : "text-white/40"}`}>{children}</div>
    </div>
  );
}

/* Restores a saved draft, keeping only values the survey offers. */
// UUID v4 for this survey session; kept in the draft so a retry is recognised as the same brief.
function newSubmissionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const SUBMISSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function restoreDraft(raw: unknown): { s: Brief; i: number } | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as { s?: Partial<Brief>; i?: number };
  const p = d.s || {};
  const s: Brief = { ...EMPTY, svc: [], qty: {} };
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  if (typeof p.role === "string" && ROLE.some((r) => r.v === p.role)) {
    const role = p.role;
    s.role = role;
    s.project = PROJECT[role].some((o) => o.v === p.project) ? (p.project as string) : null;
    s.goal = GOAL[role].some((o) => o.v === p.goal) ? (p.goal as string) : null;
    s.svc = Array.isArray(p.svc) ? p.svc.filter((k, idx, a): k is string => typeof k === "string" && SVC_BY_ROLE[role].includes(k) && a.indexOf(k) === idx) : [];
  }
  s.stage = STAGE.some((o) => o.v === p.stage) ? (p.stage as string) : null;
  s.when = WHEN.some((o) => o.v === p.when) ? (p.when as string) : null;
  s.cur = typeof p.cur === "string" && CUR[p.cur] ? p.cur : "USD";
  s.band = typeof p.band === "number" && Number.isInteger(p.band) && p.band >= 0 && p.band <= 4 ? p.band : null;
  if (p.touched === true && p.qty && typeof p.qty === "object") {
    s.touched = true;
    for (const k of s.svc) {
      const n = (p.qty as Record<string, unknown>)[k];
      if (typeof n === "number" && Number.isInteger(n) && n >= MINQ[k] && n <= MAXQ[k]) s.qty[k] = n;
    }
  }
  s.name = str(p.name, LIMITS.name); s.email = str(p.email, LIMITS.email); s.company = str(p.company, LIMITS.company);
  s.loc = str(p.loc, LIMITS.loc); s.phone = str(p.phone, LIMITS.phone); s.notes = str(p.notes, LIMITS.notes);
  s.dial = DIAL.some(([c]) => c === p.dial) ? (p.dial as string) : "+1";
  // Resume at the first step that still needs an answer.
  const need = [!s.role, !s.project, !s.svc.length, !s.goal, !s.stage, !s.when, s.band === null];
  const firstGap = need.indexOf(true);
  const saved = typeof d.i === "number" && Number.isInteger(d.i) ? d.i : 0;
  return { s, i: Math.max(0, Math.min(firstGap === -1 ? STEPS.length - 1 : firstGap, saved)) };
}

export default function ProposalSurvey() {
  const router = useRouter();
  const [S, setS] = useState<Brief>(EMPTY);
  const [i, setI] = useState(0);
  const [maxI, setMaxI] = useState(0); // furthest step reached, for jumping back from the panel
  const [done, setDone] = useState(false);
  const [ref, setRef] = useState("Pending"); // issued by the server when the brief is sent
  const [date, setDate] = useState("—");
  const [bad, setBad] = useState({ name: false, email: false });
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileErr, setFileErr] = useState("");
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const [hp, setHp] = useState(""); // spam trap, never filled by people
  const startedAt = useRef(0);
  const submissionId = useRef("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    setDate(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const r = restoreDraft(parsed);
        if (r) { setS(r.s); setI(r.i); setMaxI(r.i); }
        if (parsed && typeof parsed.id === "string" && SUBMISSION_ID.test(parsed.id)) submissionId.current = parsed.id;
      }
    } catch {}
    if (!submissionId.current) submissionId.current = newSubmissionId();
  }, []);

  const k = STEPS[i];
  const n = i + 1;
  const scopeIdx = STEPS.indexOf("scope");
  const rush = S.when === RUSH_WHEN;
  const student = S.role === "Student";
  const set = (patch: Partial<Brief>) => setS((prev) => ({ ...prev, ...patch }));
  const go = (to: number) => { setI(to); setMaxI((m) => Math.max(m, to)); setSendErr(""); window.scrollTo(0, 0); };
  const q = quantities(S);

  function pick(key: "role" | "project" | "goal" | "stage" | "when", v: string) {
    if (key === "role" && S.role !== v) set({ role: v, project: null, svc: [], qty: {}, goal: null, touched: false });
    else set({ [key]: v } as Partial<Brief>);
  }
  function toggleSvc(v: string) {
    set({ svc: S.svc.includes(v) ? S.svc.filter((x) => x !== v) : S.svc.concat(v), touched: false, qty: {} });
  }
  function setQty(key: string, raw: number) {
    const v = Math.max(MINQ[key], Math.min(MAXQ[key], raw || MINQ[key]));
    setDrafts((d) => { const c = { ...d }; delete c[key]; return c; });
    setS((prev) => ({ ...prev, touched: true, qty: { ...prev.qty, [key]: v } }));
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    let err = "";
    for (const f of Array.from(list)) {
      const dot = f.name.lastIndexOf(".");
      const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : "";
      if (!ATTACH.ext.includes(ext)) { err = "Only PDF, JPG, PNG or WEBP files can be attached here."; continue; }
      if (next.length >= ATTACH.maxFiles) { err = `Up to ${ATTACH.maxFiles} files.`; break; }
      if (next.reduce((a, x) => a + x.size, 0) + f.size > ATTACH.maxTotalBytes) { err = "Attachments are limited to 4 MB in total — we will send a link for larger files."; continue; }
      next.push(f);
    }
    setFiles(next);
    setFileErr(err);
    if (fileInput.current) fileInput.current.value = "";
  }

  function saveAndExit() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ s: S, i, id: submissionId.current })); } catch {}
    router.push("/");
  }

  async function send() {
    const name = S.name.trim(), email = S.email.trim();
    const b = { name: !name, email: !EMAIL_RE.test(email) };
    setBad(b);
    if (b.name || b.email) return;
    if (!PHONE_RE.test(S.phone)) { setSendErr("Please check the phone number — digits, spaces and + ( ) - only."); return; }
    setSending(true);
    setSendErr("");
    // Keep the session id across a reload, so retrying after a failure is not a new brief.
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ s: S, i, id: submissionId.current })); } catch {}
    try {
      const fd = new FormData();
      fd.append("brief", JSON.stringify({ ...S, name, email, company: S.company.trim(), loc: S.loc.trim(), phone: S.phone.trim(), notes: S.notes.trim(), qty: S.touched ? q : {} }));
      fd.append("submissionId", submissionId.current);
      fd.append("startedAt", String(startedAt.current));
      fd.append("website", hp);
      files.forEach((f) => fd.append("files", f, f.name));
      const res = await fetch("/api/proposal", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) { setSendErr(data.error || "We could not send your brief. Please try again."); return; }
      if (typeof data.ref === "string") setRef(data.ref);
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      setDone(true);
      window.scrollTo(0, 0);
    } catch {
      setSendErr("We could not send your brief. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  const nav = ({ ok, label, back, onNext }: { ok: boolean; label?: string; back?: boolean; onNext?: () => void }) => (
    <div className={`flex flex-wrap items-center gap-3.5 mt-7 ${COL}`}>
      {back ? <button type="button" className="nav text-secondary hover:text-black py-3" onClick={() => go(i - 1)}>← Back</button> : null}
      <button type="button" disabled={!ok || sending} onClick={onNext || (() => go(i + 1))}
        className="btn-pill btn-theme ml-auto hover:bg-[#0e3035] disabled:opacity-35 disabled:pointer-events-none">
        {sending ? "Sending…" : label || "Continue"}
      </button>
      {sendErr ? <p className={`w-full ${SMALL} ${ERR}`} role="alert">{sendErr}</p> : null}
    </div>
  );

  function pane() {
    if (done) {
      const f = S.svc.length && S.band !== null ? fit(S.svc, q, S.band, rush) : null;
      const steps: [string, string, string][] = [
        ["Within 24h", `Your proposal, priced in ${S.cur}`, `An exact figure inside the range you set${f && f[0] === "over" ? ", with a leaner option priced beside it" : ""}. Reference ${ref}.`],
        ["Also within 24h", "What we noticed in your drawings", "Conflicts, unbuildable junctions, anything worth resolving before work starts. Free whether or not you proceed."],
        ["If you proceed", "First draft in 48 hours", "So you can redirect the work before time has been spent on it."],
      ];
      return (
        <div className={`mt-9 ${COL}`}>
          <h1 className={`${HEADING} md:text-4xl font-light leading-tight max-w-[20ch]`}>Your brief is with an architect.</h1>
          <p className={`${BODY} text-secondary mt-4 max-w-[52ch]`}>{rush ? "You have a fixed date inside a week, so expect a reply within a few hours rather than tomorrow." : "Not a queue and not an auto-responder. Here is exactly what happens next."}</p>
          <div className="mt-7">
            {steps.map(([w, t, d]) => (
              <div key={w} className="grid grid-cols-1 sm:grid-cols-[116px_1fr] gap-1 sm:gap-4 py-4 border-t border-light last:border-b">
                <span className={`${MICRO} !text-brand pt-1`}>{w}</span>
                <div><b className="body-small-bold block mb-1">{t}</b><p className={`${SMALL} text-secondary`}>{d}</p></div>
              </div>
            ))}
          </div>
          <div className={`mt-7 pt-5 border-t border-light flex flex-wrap gap-6 ${BODY} text-secondary`}>
            <span>Rather talk it through? <a className="text-black font-bold underline" href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a 30-minute call</a></span>
            <span>Urgent? <a className="text-black font-bold underline" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a></span>
          </div>
        </div>
      );
    }
    if (k === "role") return (<>
      <Head n={n} lab="About you" h="Who are we preparing this for?" sub="Every question after this one is shaped by your answer. A committee, a buyer and a contractor need very different things from the same building." />
      <Opts>{ROLE.map((r) => <Opt key={r.v} label={r.l || r.v} desc={r.d} tag={r.t} on={S.role === r.v} onClick={() => pick("role", r.v)} />)}</Opts>
      <Rs html={S.role ? ROLE_RS[S.role] : ""} />{nav({ ok: !!S.role })}
    </>);
    if (k === "project") return (<>
      <Head n={n} lab="The project" h="What are you working on?" sub="Pick the closest. Scale changes how we build, not only what we charge." />
      <Opts>{(PROJECT[S.role || ""] || []).map((p) => <Opt key={p.v} label={p.v} desc={p.d} tag={p.t} on={S.project === p.v} onClick={() => pick("project", p.v)} />)}</Opts>
      <Rs html={S.project ? PROJECT_RS[S.project] : ""} />{nav({ ok: !!S.project, back: true })}
    </>);
    if (k === "svc") return (<>
      <Head n={n} lab="The work" h="What do you need made?" sub="Choose everything that applies. Services that share a model cost materially less together than apart — and we will tell you where you need fewer." multi />
      <Opts>{(SVC_BY_ROLE[S.role || ""] || []).map((key) => <Opt key={key} label={SVC[key].v} desc={SVC[key].d} on={S.svc.includes(key)} sq onClick={() => toggleSvc(key)} />)}</Opts>
      <Rs html={S.svc.length ? SVC_RS[S.svc[S.svc.length - 1]] : ""} />{nav({ ok: S.svc.length > 0, back: true })}
    </>);
    if (k === "goal") return (<>
      <Head n={n} lab="The purpose" h="What does this actually need to achieve?" sub="The single most useful question on this form. It changes the cameras, the lighting and the level of finish before any modelling starts." />
      <Opts>{(GOAL[S.role || ""] || []).map((g) => <Opt key={g.v} label={g.v} desc={g.d} tag={g.t} on={S.goal === g.v} onClick={() => pick("goal", g.v)} />)}</Opts>
      <Rs html={S.goal ? GOAL_RS[S.goal] : ""} />{nav({ ok: !!S.goal, back: true })}
    </>);
    if (k === "stage") return (<>
      <Head n={n} lab="Where it stands" h="How far along is the project?" sub="Honest rather than optimistic. Nothing here disqualifies you — it changes what we recommend." />
      <Opts>{STAGE.map((s) => <Opt key={s.v} label={s.v} desc={s.d} tag={s.t} on={S.stage === s.v} onClick={() => pick("stage", s.v)} />)}</Opts>
      <Rs html={S.stage ? STAGE_RS[S.stage] : ""} />{nav({ ok: !!S.stage, back: true })}
    </>);
    if (k === "when") return (<>
      <Head n={n} lab="Timing" h="When do you need it in hand?" sub="Including the date behind the one you tell suppliers. If a date is not achievable we say so in the proposal, not in week three." />
      <Opts>{WHEN.map((w) => <Opt key={w.v} label={w.v} desc={w.d} tag={w.t === "+35%" ? "rush" : w.t} on={S.when === w.v} onClick={() => pick("when", w.v)} />)}</Opts>
      <Rs html={S.when ? WHEN_RS[S.when] : ""} />{nav({ ok: !!S.when, back: true })}
    </>);
    if (k === "budget") {
      const c = CUR[S.cur];
      return (<>
        <Head n={n} lab="Your budget" h="What have you set aside for this?" sub="You tell us the figure — we do not put one in front of you. The next step shows what that range covers, and you can change it at any point." />
        <div className={`mt-5 ${COL}`}>
          <p className={`${MICRO} mb-2.5`}>Your currency</p>
          <div className="flex flex-wrap gap-2">{Object.keys(CUR).map((code) => {
            const on = S.cur === code;
            return (
              <button type="button" key={code} aria-pressed={on} onClick={() => { set({ cur: code, band: null, touched: false, qty: {} }); window.scrollTo(0, 0); }}
                className={`body-small rounded-full border px-4 py-2 transition-colors ${on ? "bg-[var(--color-brand)] border-brand text-white" : "border-light hover:border-brand"}`}>
                {CUR[code].sym} {code}<small className={`ml-1.5 ${SMALL} ${on ? "text-white/70" : "text-secondary"}`}>{CUR[code].loc}</small>
              </button>);
          })}</div>
          <p className={`${SMALL} text-secondary mt-3.5 max-w-[54ch] [&_b]:font-bold [&_b]:text-black`}><Rich html={CUR_RS} /><br /><span className="opacity-80">Working elsewhere? Choose US dollars and name your currency at the last step — we will quote and invoice in yours.</span></p>
        </div>
        {student ? <div className={NOTE.replace("mt-5", "mt-4")}><b className="block mb-1">Student rates applied — {STUDENT_PCT}% below our standard ladder.</b> The ranges below are already reduced; the same scope at our commercial rate would start at {c.sym + " " + c.bands[0].replace("Under ", "")}. Proof of enrolment is confirmed before we start.</div> : null}
        <Opts>{bandsFor(S.cur, student).map((b, bi) => <Opt key={bi} label={c.sym + " " + b} tag={BAND_LABEL[bi]} on={S.band === bi} onClick={() => set({ band: bi, touched: false, qty: {} })} />)}</Opts>
        <Rs html={S.band !== null ? BAND_RS[S.band] : ""} />{nav({ ok: S.band !== null, back: true })}
      </>);
    }
    if (k === "scope") {
      const f = fit(S.svc, q, S.band ?? 2, rush);
      return (<>
        <Head n={n} lab="What that covers" h="Here is what your range typically delivers." sub="Built from your budget, not the other way round. Change anything — the fit updates as you go, and nothing here is binding." />
        <div className={`mt-5 grid ${COL}`}>{S.svc.map((key) => {
          const v = q[key];
          return (
            <div key={key} className="grid grid-cols-[1fr_auto] gap-4 items-center py-4 border-t border-light last:border-b">
              <div><span className="block body-small">{SVC[key].v}</span><span className={`block ${SMALL} text-secondary mt-0.5`}>{UNIT[key]}{v === 1 ? "" : "s"}</span></div>
              <div className="flex items-center border border-light rounded-[3px] overflow-hidden">
                <button type="button" aria-label="Fewer" disabled={v <= MINQ[key]} onClick={() => setQty(key, v - 1)} className="w-9 h-9 text-secondary hover:enabled:bg-black/5 hover:enabled:text-black disabled:opacity-30">−</button>
                <input type="number" inputMode="numeric" min={MINQ[key]} max={MAXQ[key]} aria-label={`${SVC[key].v} quantity`}
                  value={drafts[key] ?? String(v)} onChange={(ev) => setDrafts((d) => ({ ...d, [key]: ev.target.value }))}
                  onBlur={(ev) => setQty(key, parseInt(ev.target.value, 10))}
                  className="w-14 h-9 text-center bg-transparent border-x border-light outline-none focus:bg-black/5 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                <button type="button" aria-label="More" disabled={v >= MAXQ[key]} onClick={() => setQty(key, v + 1)} className="w-9 h-9 text-secondary hover:enabled:bg-black/5 hover:enabled:text-black disabled:opacity-30">+</button>
              </div>
            </div>);
        })}</div>
        <div aria-live="polite" className={`${NOTE.replace("mt-5", "mt-4")} ${f[0] === "over" ? "!border-[#B4502F]" : ""}`}><b>{f[1]}.</b> {f[0] === "over" ? "We will price this scope and a leaner version beside it, so you can see what the difference buys." : f[0] === "edge" ? "Your proposal confirms it exactly, and we will flag anything that could be trimmed without losing the point." : "There is room here — we may recommend adding to it, or simply quote less."}</div>
        {S.touched ? <button type="button" className={`${SMALL} text-brand underline mt-3.5`} onClick={() => { set({ touched: false, qty: {} }); setDrafts({}); }}>Reset to our recommendation</button> : null}
        <p className={`${SMALL} text-secondary leading-relaxed mt-5 pt-4 border-t border-light ${COL}`}><b className="text-black font-bold">How this figure behaves.</b> The range you chose reflects the scope shown above. If the work turns out to be larger or smaller than this once we have your drawings — more views, additional disciplines, a different level of detail — the price moves with it, and we tell you before anything starts rather than after. Nothing here is binding on either of us until you accept a written proposal.</p>
        {nav({ ok: true, back: true })}
      </>);
    }
    const placeholder = S.role === "Developer" ? "Launch date, unit mix, which channels this feeds…" : student ? "Submission date, what your jury is assessing…" : "Who signs it off, anything unresolved, and your currency if it is not listed…";
    const field = (id: string, label: string, el: ReactNode, error?: { show: boolean; text: string }) => (
      <div><label htmlFor={id} className={`block ${MICRO} mb-1.5`}>{label}</label>{el}{error?.show ? <p className={`${SMALL} ${ERR} mt-1`}>{error.text}</p> : null}</div>
    );
    return (<>
      <Head n={n} lab="Where to send it" h="Where should the proposal go?" sub="Read by a named architect, not a queue. One reply, no sequence, no mailing list." />
      <div className={`mt-5 grid gap-4 ${COL}`}>
        <button type="button" onClick={() => fileInput.current?.click()} className="group flex items-center gap-3 w-full py-3 border-b border-light text-left">
          <span aria-hidden="true" className="grid place-items-center w-[30px] h-[30px] flex-none rounded-full border border-light text-secondary transition-colors group-hover:border-brand group-hover:text-brand">↑</span>
          <span><b className="block body-small font-bold">Attach drawings or references</b><span className={`${SMALL} text-secondary`}>PDF · JPG · PNG · WEBP, up to 4 MB in total. Larger CAD files (DWG · RVT · SKP)? We will send you a secure upload link after your brief. NDA on request before anything is opened.</span></span>
        </button>
        <input ref={fileInput} type="file" multiple accept={ATTACH.accept} hidden onChange={(ev) => addFiles(ev.target.files)} />
        {files.length || fileErr ? (
          <div className="grid gap-1 -mt-1.5">
            {files.map((f, fi) => (
              <div key={fi} className={`flex items-center gap-2.5 ${SMALL} text-secondary`}><span className="flex-1 min-w-0 truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span><button type="button" className="text-brand underline" onClick={() => setFiles(files.filter((_, x) => x !== fi))}>Remove</button></div>
            ))}
            {fileErr ? <p className={`${SMALL} ${ERR}`} role="alert">{fileErr}</p> : null}
          </div>
        ) : null}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("i-name", "Name", <input id="i-name" autoComplete="name" maxLength={LIMITS.name} value={S.name} placeholder="Full name" onChange={(ev) => set({ name: ev.target.value })} className={`${FIELD} ${bad.name ? "border-[#B4502F]" : "border-light"}`} />, { show: bad.name, text: "Please add your name" })}
          {field("i-email", "Email", <input id="i-email" type="email" autoComplete="email" maxLength={LIMITS.email} value={S.email} placeholder="you@practice.com" onChange={(ev) => set({ email: ev.target.value })} className={`${FIELD} ${bad.email ? "border-[#B4502F]" : "border-light"}`} />, { show: bad.email, text: "Please check the email address" })}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("i-company", "Practice or company", <input id="i-company" autoComplete="organization" maxLength={LIMITS.company} value={S.company} placeholder="Optional" onChange={(ev) => set({ company: ev.target.value })} className={`${FIELD} border-light`} />)}
          {field("i-loc", "Project location", <input id="i-loc" maxLength={LIMITS.loc} value={S.loc} placeholder="City, country" onChange={(ev) => set({ loc: ev.target.value })} className={`${FIELD} border-light`} />)}
        </div>
        <div className="grid grid-cols-[120px_1fr] gap-3 items-end">
          {field("i-dial", "Code", <select id="i-dial" value={S.dial} onChange={(ev) => set({ dial: ev.target.value })} className={`${FIELD} border-light`}>{DIAL.map(([c, l]) => <option key={c} value={c}>{c === "other" ? "Other" : c + " " + l}</option>)}</select>)}
          {field("i-phone", "Phone or WhatsApp", <input id="i-phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} value={S.phone} placeholder="Optional" onChange={(ev) => set({ phone: ev.target.value })} className={`${FIELD} border-light`} />)}
        </div>
        {field("i-notes", "Anything we should know", <textarea id="i-notes" maxLength={LIMITS.notes} value={S.notes} placeholder={placeholder} onChange={(ev) => set({ notes: ev.target.value })} className={`${FIELD} border-light resize-y min-h-[62px]`} />)}
        <div aria-hidden="true" className="absolute -left-[10000px] w-px h-px overflow-hidden"><label htmlFor="i-website">Website</label><input id="i-website" tabIndex={-1} autoComplete="off" value={hp} onChange={(ev) => setHp(ev.target.value)} /></div>
      </div>
      <p className={`${SMALL} text-secondary mt-4 max-w-[54ch]`}>Your drawings are never shared, published or used as portfolio work without written permission. An NDA is signed before anything is opened if you ask.</p>
      {nav({ ok: true, label: "Send brief", back: true, onNext: send })}
    </>);
  }

  /* live proposal panel */
  const bt = bandText(S.cur, S.band, student);
  const showQ = S.band !== null && i >= scopeIdx;
  const fitNow = S.svc.length && S.band !== null && (i >= scopeIdx || done) ? fit(S.svc, q, S.band, rush) : null;
  const edit = (step: number) => (!done && step <= maxI && step !== i ? () => go(step) : undefined);
  const cur = (...steps: number[]) => !done && steps.includes(i);
  const filled = [!!(S.name || S.role), !!S.project, !!S.goal, S.svc.length > 0, !!S.when, !!bt];
  const count = filled.filter(Boolean).length;
  const pct = done ? 100 : Math.round((count / filled.length) * 100);
  const muted = "text-white/60";
  const li = `grid grid-cols-[1fr_auto] gap-3 py-1 ${SMALL} tabular-nums`;

  return (
    <div className="grid lg:grid-cols-[1.08fr_0.92fr] min-h-screen">
      <section className="flex flex-col px-5 sm:px-6 lg:px-12 pt-5 pb-8 lg:pb-12 lg:min-h-screen">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center">
            <Image src="/logo/logo-without-text-theme.svg" alt="Onyx Renders" width={40} height={40} className="w-9 h-9 lg:w-11 lg:h-11" unoptimized priority />
          </Link>
          {done ? <Link href="/" className="ml-auto nav text-secondary hover:text-black">Back to site</Link>
            : <button type="button" onClick={saveAndExit} className="ml-auto nav text-secondary hover:text-black">Save and exit</button>}
        </div>
        <div className="flex gap-[3px] mt-5" aria-hidden="true">{STEPS.map((_, x) => <i key={x} className={`flex-1 h-[3px] rounded-sm transition-colors ${x < i || done ? "bg-[var(--color-brand)]" : "bg-black/15"}`} />)}</div>
        <div className="flex flex-col flex-1">{pane()}</div>
      </section>

      <aside aria-label="Your proposal so far" className="flex flex-col text-white bg-[linear-gradient(165deg,#114046_0%,#0e3035_100%)] px-5 sm:px-6 lg:px-10 py-7 lg:py-6 lg:sticky lg:top-0 lg:h-screen lg:overflow-auto">
        <div className="flex flex-col flex-1 rounded-md border border-white/15 bg-white/5 p-5 sm:p-7 shadow-2xl">
          <div className="flex items-start gap-3.5 pb-4 border-b border-white/15">
            <div><p className={`${SMALL} uppercase tracking-[0.22em] ${muted}`}>Proposal</p><h3 className="body-small mt-1.5">{done ? "With an architect" : S.svc.length ? "Taking shape" : "Being prepared"}</h3></div>
            <span className={`ml-auto text-[0.65rem] uppercase tracking-[0.18em] border px-2.5 py-1 rounded-sm whitespace-nowrap ${done ? "bg-white text-brand border-white" : "border-white/25 text-white/70"}`}>{done ? "Submitted" : "Draft"}</span>
          </div>
          <div className={`flex flex-wrap gap-5 py-3 border-b border-white/15 ${SMALL} ${muted} tabular-nums`}>
            <span>Ref <b className="text-white font-bold">{ref}</b></span><span>Date <b className="text-white font-bold">{date}</b></span><span>Held <b className="text-white font-bold">30 days</b></span>
          </div>
          <div className="py-3 border-b border-white/15">
            <div className={`flex justify-between items-baseline mb-2 ${PANEL_LABEL}`}><span>{done ? "Brief complete" : `${count} of ${filled.length} sections complete`}</span><b className="text-white font-bold tracking-normal">{pct}%</b></div>
            <div className="h-1 rounded-full bg-white/15 overflow-hidden" role="progressbar" aria-label="Proposal completeness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <i className="block h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <Sec label="Prepared for" filled={filled[0]} cur={cur(0, 8)} onEdit={edit(S.name && maxI >= 8 ? 8 : 0)}>
            {S.name ? <>{S.name}{S.company ? <><br /><span className={muted}>{S.company}</span></> : null}</> : S.role ? roleLabel(S.role) : "Awaiting your details"}
          </Sec>
          <Sec label="Project" filled={filled[1]} cur={cur(1, 4)} onEdit={edit(1)}>
            {S.project ? <>{S.project}{S.loc ? ` · ${S.loc}` : ""}{S.stage ? <><br /><span className={muted}>{S.stage}</span></> : null}</> : "Not yet described"}
          </Sec>
          <Sec label="Purpose" filled={filled[2]} cur={cur(3)} onEdit={edit(3)}>{S.goal || "Not yet stated"}</Sec>
          <Sec label="Scope of work" filled={filled[3]} cur={cur(2, scopeIdx)} onEdit={edit(maxI >= scopeIdx ? scopeIdx : 2)}>
            {S.svc.length ? <>
              {S.svc.map((key) => <div className={li} key={key}><span className={muted}>{SVC[key].v}</span>{showQ ? <span>{plural(q[key], UNIT[key])}</span> : null}</div>)}
              {rush ? <div className={`${li} border-t border-white/15 mt-1.5 pt-2`}><span className={muted}>Rush schedule</span><span>confirmed first</span></div> : null}
              {student ? <div className={`${li} border-t border-white/15 mt-1.5 pt-2`}><span className={muted}>Student rate</span><span>−{STUDENT_PCT}%</span></div> : null}
            </> : "No services selected"}
          </Sec>
          <Sec label="Delivery" filled={filled[4]} cur={cur(5)} onEdit={edit(5)}>
            {S.when ? <>{S.when}{rush ? <><br /><span className={muted}>Rush schedule — confirmed before we start</span></> : null}</> : "Awaiting your deadline"}
          </Sec>
          <Sec label="Your budget" filled={filled[5]} cur={cur(6)} onEdit={edit(6)}>
            {bt ? <>
              <span className="text-xl font-light tabular-nums">{bt}</span>
              <p className={`${SMALL} ${muted} mt-1.5`}>Your figure, in {CUR[S.cur].name}. We quote and invoice in it, and never quote past it without telling you.</p>
              {fitNow ? <span className={`inline-block mt-2 text-[0.7rem] uppercase tracking-[0.12em] border px-2 py-0.5 rounded-sm ${fitNow[0] === "over" ? "border-[#F0A58A] text-[#F0A58A]" : "border-white/60"}`}>{fitNow[1]}</span> : null}
              {!done && i > scopeIdx ? <button type="button" className={`block mt-2.5 ${SMALL} underline`} onClick={() => go(scopeIdx)}>Adjust the scope</button> : null}
            </> : "You tell us — we do not guess"}
          </Sec>

          <div className="py-3">
            <p className={`${PANEL_LABEL} mb-1.5`}>Terms, fixed</p>
            <div className={`grid gap-1.5 ${SMALL} text-white/70`}>
              {["Quoted and invoiced in your own currency", "Unlimited revisions within the delivery phase", "Full rights transfer on final payment", "NDA on request · white-label available"].map((t) => (
                <div key={t} className="grid grid-cols-[13px_1fr] gap-2"><i className="not-italic text-white">—</i><span>{t}</span></div>
              ))}
            </div>
          </div>
          <div className={`mt-auto pt-3.5 ${SMALL} ${muted} leading-relaxed`}>
            <span>{done ? "Received. A named architect is reading this now — your full proposal follows within 24 hours." : "You set the budget. We shape the scope to it and never quote past it without saying so."}</span>
            <p className="mt-2.5">Figures follow the scope. If it grows or shrinks once we see your drawings, the price moves with it — stated before work starts, never after.</p>
            <div className="mt-4 flex flex-wrap gap-4">
              <span><b className="block text-white body-small font-normal">1,100+</b>projects since 2020</span>
              <span><b className="block text-white body-small font-normal">225+</b>clients, 30+ countries</span>
              <span><b className="block text-white body-small font-normal">93%</b>repeat &amp; preferred</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
