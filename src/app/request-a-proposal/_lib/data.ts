// Request a Proposal — questions, budget bands and scope logic.
// Shared by the survey page (client) and /api/proposal (server), so the server can check
// every submitted answer against the same lists the visitor was shown.

export type Option = { v: string; l?: string; d?: string; t?: string };

/* ===== CURRENCY & BUDGET BANDS — single editable block =====
   Bands are written natively per currency in round local numbers,
   NOT converted, so nothing reads like a conversion artifact.
   Verify against your own pricing before launch. */
export const CUR: Record<string, { sym: string; name: string; loc: string; bands: string[] }> = {
  USD: { sym: "$", name: "US dollar", loc: "United States", bands: ["Under 4,500", "4,500 – 15,000", "15,000 – 34,000", "34,000 – 72,000", "72,000 +"] },
  GBP: { sym: "£", name: "pound sterling", loc: "United Kingdom", bands: ["Under 3,500", "3,500 – 12,000", "12,000 – 27,000", "27,000 – 57,000", "57,000 +"] },
  EUR: { sym: "€", name: "euro", loc: "Eurozone", bands: ["Under 4,000", "4,000 – 14,000", "14,000 – 31,000", "31,000 – 66,000", "66,000 +"] },
  CAD: { sym: "CA$", name: "Canadian dollar", loc: "Canada", bands: ["Under 6,000", "6,000 – 20,000", "20,000 – 46,000", "46,000 – 98,000", "98,000 +"] },
  AUD: { sym: "A$", name: "Australian dollar", loc: "Australia", bands: ["Under 7,000", "7,000 – 23,000", "23,000 – 52,000", "52,000 – 110,000", "110,000 +"] },
  CHF: { sym: "CHF", name: "Swiss franc", loc: "Switzerland", bands: ["Under 4,000", "4,000 – 13,000", "13,000 – 30,000", "30,000 – 64,000", "64,000 +"] },
  AED: { sym: "AED", name: "UAE dirham", loc: "UAE", bands: ["Under 16,500", "16,500 – 55,000", "55,000 – 125,000", "125,000 – 265,000", "265,000 +"] },
  SAR: { sym: "SAR", name: "Saudi riyal", loc: "Saudi Arabia", bands: ["Under 17,000", "17,000 – 56,000", "56,000 – 128,000", "128,000 – 270,000", "270,000 +"] },
  SGD: { sym: "S$", name: "Singapore dollar", loc: "Singapore", bands: ["Under 6,000", "6,000 – 20,000", "20,000 – 45,000", "45,000 – 96,000", "96,000 +"] },
};
const STUDENT_OFF = 0.45; /* 45% off — the one number that drives the whole student ladder */
export const STUDENT_PCT = Math.round(STUDENT_OFF * 100);

function roundNice(n: number) {
  if (n < 2000) return Math.round(n / 100) * 100;
  if (n < 20000) return Math.round(n / 500) * 500;
  if (n < 200000) return Math.round(n / 1000) * 1000;
  return Math.round(n / 5000) * 5000;
}
function fmt(n: number) {
  return n.toLocaleString("en-GB");
}
/* derive the student ladder from the standard one so the two can never drift apart */
function studentBands(code: string) {
  const f = 1 - STUDENT_OFF;
  return CUR[code].bands.map((b) => {
    const nums = (b.match(/[\d,]+/g) || []).map((x) => parseInt(x.replace(/,/g, ""), 10));
    if (/^Under/i.test(b)) return "Under " + fmt(roundNice(nums[0] * f));
    if (/\+\s*$/.test(b)) return fmt(roundNice(nums[0] * f)) + " +";
    return fmt(roundNice(nums[0] * f)) + " – " + fmt(roundNice(nums[1] * f));
  });
}
export function bandsFor(code: string, student: boolean) {
  return student ? studentBands(code) : CUR[code].bands;
}
export const BAND_LABEL = ["Entry", "Focused", "Standard", "Full", "Programme"];

/* relative weight of one unit of each service — unitless, never shown */
const W: Record<string, number> = { vis: 1, film: 4.2, tour: 2.4, config: 6.3, plans: 0.24, design: 6.3, interior: 0.95, planning: 2.5, bim: 3.2, draw: 0.18, permit: 2.4, docs: 4.7, model: 1.2 };
/* capacity available at each band, in those same units */
const CAP = [3, 9, 20, 42, 80];
export const UNIT: Record<string, string> = { vis: "view", film: "film", tour: "tour", config: "build", plans: "unit type", design: "project", interior: "room", planning: "study", bim: "discipline", draw: "sheet", permit: "submission", docs: "package", model: "model" };
export const MINQ: Record<string, number> = { vis: 1, film: 1, tour: 1, config: 1, plans: 2, design: 1, interior: 2, planning: 1, bim: 1, draw: 4, permit: 1, docs: 1, model: 1 };
export const MAXQ: Record<string, number> = { vis: 24, film: 4, tour: 6, config: 2, plans: 30, design: 3, interior: 20, planning: 4, bim: 5, draw: 120, permit: 3, docs: 3, model: 8 };
/* volume curve: reuse of one model set makes each extra unit cheaper */
function vol(n: number) {
  return n >= 16 ? 0.68 : n >= 9 ? 0.75 : n >= 4 ? 0.85 : 1;
}
function cost(svc: string[], qty: Record<string, number>) {
  let t = 0;
  svc.forEach((k) => {
    const n = qty[k] || MINQ[k];
    t += W[k] * n * vol(n);
  });
  return t;
}
/* share of a package each service typically takes when selected together */
const SHARE: Record<string, number> = { vis: 3, film: 2, tour: 1.2, config: 2, plans: 0.8, design: 3, interior: 2, planning: 1.5, bim: 2.5, draw: 1.5, permit: 1.2, docs: 2.5, model: 1 };
function capFor(band: number, rush: boolean) {
  let cap = CAP[band] !== undefined ? CAP[band] : CAP[2];
  if (rush) cap /= 1.35;
  return cap;
}
/* allocate capacity by share, then trim until it genuinely fits */
export function recommend(svc: string[], band: number, rush: boolean) {
  const q: Record<string, number> = {};
  if (!svc.length) return q;
  const cap = capFor(band, rush);
  const tot = svc.reduce((a, k) => a + SHARE[k], 0);
  svc.forEach((k) => {
    const slice = cap * (SHARE[k] / tot);
    const step = k === "draw" ? 2 : 1;
    let n = MINQ[k];
    while (n + step <= MAXQ[k] && W[k] * (n + step) * vol(n + step) <= slice) n += step;
    q[k] = n;
  });
  /* trim: drop the costliest line first until the whole package fits */
  let guard = 0;
  while (cost(svc, q) > cap && guard++ < 500) {
    const cuttable = svc.filter((k) => q[k] > MINQ[k]);
    if (!cuttable.length) break; // all at minimum — genuinely over, reported honestly
    const k = cuttable.sort((a, b) => W[b] * q[b] - W[a] * q[a])[0];
    q[k] = Math.max(MINQ[k], q[k] - (k === "draw" ? 2 : 1));
  }
  /* grow back any single cheap line that still fits, so capacity is not wasted */
  guard = 0;
  while (guard++ < 300) {
    const order = svc.slice().sort((a, b) => W[a] - W[b]);
    let grew = false;
    for (const k of order) {
      const step = k === "draw" ? 2 : 1;
      if (q[k] + step > MAXQ[k]) continue;
      const t = { ...q };
      t[k] = q[k] + step;
      if (cost(svc, t) <= cap) {
        q[k] = t[k];
        grew = true;
        break;
      }
    }
    if (!grew) break;
  }
  return q;
}
export type Fit = ["in" | "edge" | "over", string];
export function fit(svc: string[], qty: Record<string, number>, band: number, rush: boolean): Fit {
  const cap = capFor(band, rush);
  const r = cost(svc, qty) / cap;
  if (r <= 0.8) return ["in", "Comfortably within your range"];
  if (r <= 1.02) return ["edge", "At the top of your range"];
  return ["over", "Above your range — we will show a leaner option too"];
}

export const ROLE: Option[] = [
  { v: "Developer", d: "Building to sell, lease or hold", t: "330 projects" },
  { v: "Architect", l: "Architect or practice", d: "Delivering for your own client", t: "385 projects" },
  { v: "Interior designer", d: "Specifying a scheme for approval", t: "220 projects" },
  { v: "Homeowner", d: "Building or renovating your own place", t: "110 projects" },
  { v: "Contractor", l: "Contractor or construction", d: "Pricing, coordinating or building it", t: "BIM & docs" },
  { v: "Student", d: "Thesis, studio project or portfolio", t: `${STUDENT_PCT}% off` },
];
export const ROLE_RS: Record<string, string> = {
  Developer: "<b>Scheduled backwards from your launch date</b>, not forwards from ours. Opening on the date you committed to is worth more than any single image.",
  Architect: "<b>White-label as standard.</b> The work carries your practice's name with no attribution to us, and we read your set the way your contractor will before modelling anything.",
  "Interior designer": "<b>Your scheme, rendered honestly.</b> Materials built from real product data rather than whatever flatters, so what your client signs off is what the contractor receives.",
  Homeowner: "<b>No sales team between you and an architect.</b> A registered architect reads your drawings and says plainly what is missing — free whether or not you proceed.",
  Contractor: "<b>Drawn by architects, not drafters.</b> Which shows at the junctions, where a set either prices cleanly or generates a fortnight of RFIs.",
  Student: `<b>${STUDENT_PCT}% student rate, same team and same standard.</b> We remember the week before a jury, and we do not treat student work as filler.`,
};
export const PROJECT: Record<string, Option[]> = {
  Developer: [{ v: "Single villa or house" }, { v: "Boutique residential", d: "2–10 units" }, { v: "Mid-rise or planned community", d: "11–50 units" }, { v: "High-rise or large scale", d: "50+ units" }, { v: "Commercial or mixed-use" }, { v: "Hospitality or resort" }, { v: "Masterplan or land development" }],
  Architect: [{ v: "Residential" }, { v: "Commercial or workplace" }, { v: "Hospitality" }, { v: "Public or civic" }, { v: "Masterplan" }, { v: "Competition entry", d: "Fixed submission date", t: "rush" }, { v: "Interiors or fit-out" }],
  "Interior designer": [{ v: "Residential interiors" }, { v: "Show unit or sales suite" }, { v: "Hospitality interiors" }, { v: "Workplace or office" }, { v: "Retail" }, { v: "Furniture or product" }],
  Homeowner: [{ v: "New house" }, { v: "Extension" }, { v: "Renovation or remodel" }, { v: "Interiors only" }, { v: "Not decided yet", d: "We will advise" }],
  Contractor: [{ v: "Residential build" }, { v: "Commercial build" }, { v: "Fit-out" }, { v: "Infrastructure or site works" }, { v: "Tender package", d: "Pricing stage" }],
  Student: [{ v: "Final thesis" }, { v: "Studio project" }, { v: "Portfolio set" }, { v: "Competition entry" }],
};
export const PROJECT_RS: Record<string, string> = {
  "High-rise or large scale": "<b>Scale changes the method, not only the price.</b> Above fifty units we build one reusable model set, so unit imagery, plans and later phases all come from the same geometry.",
  "Mid-rise or planned community": "<b>At this size phasing is the decision that matters.</b> Phase one must look finished while phase three is still a drawing.",
  "Competition entry": "<b>Fixed dates are planned backwards from submission</b>, with clay approval early so no render time is spent on a view that changes.",
  "Masterplan or land development": "<b>The site model is built to be kept.</b> Later phases reuse it, which is why a second release costs materially less.",
  "Not decided yet": "<b>A normal place to start.</b> Describe what the finished thing has to do and we will tell you which services apply — usually fewer than people expect.",
  "Tender package": "<b>Every unresolved detail becomes a risk allowance in someone's price.</b> Documentation drawn to a buildable standard costs more to produce and less to build.",
};
export const SVC: Record<string, { v: string; d: string }> = {
  vis: { v: "Photoreal visuals", d: "Exterior, interior or aerial stills" },
  film: { v: "Animation or walkthrough", d: "Launch film, flyover or interior sequence" },
  tour: { v: "360° virtual tour", d: "Browser-based, no app needed" },
  config: { v: "Configurator or VR", d: "Something the viewer controls" },
  plans: { v: "Marketing floor plans", d: "Furnished 2D and 3D plans for buyers" },
  design: { v: "Architectural design", d: "We design it — concept to developed drawings" },
  interior: { v: "Interior design", d: "We specify layouts, finishes and joinery" },
  planning: { v: "Space or master planning", d: "Layout, density, phasing" },
  bim: { v: "BIM model & coordination", d: "Revit, clash detection, schedules" },
  draw: { v: "Technical drawings", d: "Plans, sections, elevations, CAD" },
  permit: { v: "Permit or planning set", d: "Assembled to your authority's checklist" },
  docs: { v: "Construction documentation", d: "Details, schedules, specification" },
  model: { v: "Editable 3D model", d: "The model itself, handed to you for your own pipeline" },
};
export const SVC_BY_ROLE: Record<string, string[]> = {
  Developer: ["vis", "film", "tour", "config", "plans", "design", "planning"],
  Architect: ["vis", "film", "bim", "draw", "docs", "permit", "model", "tour"],
  "Interior designer": ["vis", "interior", "tour", "plans", "model", "config"],
  Homeowner: ["vis", "design", "interior", "draw", "permit", "tour"],
  Contractor: ["bim", "docs", "draw", "permit", "vis", "model"],
  Student: ["vis", "film", "design", "planning", "model", "tour"],
};
export const SVC_RS: Record<string, string> = {
  vis: "<b>Most clients order more views than they need.</b> Tell us what each image must achieve and we usually recommend fewer, in more lighting conditions — one model, three deliverables.",
  film: "<b>Camera moves are approved before render time is spent.</b> You see a low-resolution animatic first, which is the stage where changes still cost nothing.",
  tour: "<b>Removes the appointment from your sales process.</b> Opens in any browser, and the enquiry you lose is usually the one that needed an answer on a Sunday.",
  config: "<b>A configured enquiry is worth more than a contact form</b>, because the buyer has already decided something before the first call.",
  plans: "<b>A plan a buyer has to decode is a plan they stop looking at.</b> Every type built as a reusable file, so a layout change is a revision not a redraw.",
  design: "<b>Designed by the studio that will also draw it.</b> Six architects led by a PCATP-registered architect; the design is tested against documentation as it develops.",
  interior: "<b>Specified and visualized by the same team.</b> The finish schedule and the render come from one set of data.",
  planning: "<b>Half a percent of lost efficiency repeats on every floor</b>, for the life of the building. Layouts are compared on net-to-gross, not on taste.",
  bim: "<b>A clash caught on screen costs an hour.</b> The same clash on site costs a change order.",
  draw: "<b>Produced from the model, not drawn separately</b>, which removes the entire category of error where an elevation no longer matches its plan.",
  permit: "<b>Reviewers are not looking for a reason to approve.</b> We work from your authority's published checklist and confirm anything ambiguous before issue.",
  docs: "<b>Every unresolved detail becomes a line in a contractor's risk allowance.</b> Buildable details take longer to draw and cost less to build.",
  model: "<b>You receive the model itself</b>, named, layered and organised to survive a handover — in the formats your own pipeline needs. It sits alongside anything else you have chosen rather than replacing it.",
};
export const GOAL: Record<string, Option[]> = {
  Developer: [{ v: "Open sales before we build", t: "off-plan" }, { v: "Raise funding or win investors" }, { v: "Clear planning or committee" }, { v: "Refresh a stalled campaign" }, { v: "Price and coordinate the build" }],
  Architect: [{ v: "Win the commission or pitch" }, { v: "Get my client to approve the design" }, { v: "Clear planning or committee" }, { v: "Issue for tender or construction" }, { v: "Portfolio and practice marketing" }],
  "Interior designer": [{ v: "Get the client to sign off the scheme" }, { v: "Compare two material directions" }, { v: "Fit out a show unit or sales suite" }, { v: "Pitch for new work" }],
  Homeowner: [{ v: "Decide what to build before I commit" }, { v: "Get planning or permit approval" }, { v: "Get accurate quotes from builders" }, { v: "See it before I spend the money" }],
  Contractor: [{ v: "Price the job accurately" }, { v: "Coordinate before we start on site" }, { v: "Resolve something already on site" }, { v: "Win the tender" }],
  Student: [{ v: "Present a thesis or jury" }, { v: "Build a portfolio for applications" }, { v: "Enter a competition" }],
};
export const GOAL_RS: Record<string, string> = {
  "Open sales before we build": "<b>Then the images are the product</b> until the building exists. We plan views around the buyer journey — arrival, setting, unit type, outlook — rather than around the elevations.",
  "Raise funding or win investors": "<b>Investors need scale and context, not beauty.</b> Aerials, phasing diagrams and one honest hero do more than twelve polished stills.",
  "Clear planning or committee": "<b>Daylight, accurate context and restraint.</b> A committee submission that looks like a sales brochure invites scepticism; we deliberately pull these back.",
  "Win the commission or pitch": "<b>Turnaround matters more than polish here.</b> First draft in 48 hours so you can direct it before the pitch date, and white-label throughout.",
  "Get my client to approve the design": "<b>Render the decision, not the building.</b> Two options from an identical camera turns a difficult meeting into a short one.",
  "Get the client to sign off the scheme": "<b>Most interior disputes are about something nobody could picture.</b> Two schemes side by side from one camera is the fastest route to a yes.",
  "Compare two material directions": "<b>Identical cameras, different schemes.</b> The comparison has to be real or the decision reopens later.",
  "Decide what to build before I commit": "<b>This is the cheapest money you will spend on the project.</b> Deciding on an image costs one revision; deciding on site costs a programme.",
  "Get accurate quotes from builders": "<b>Then drawings matter more than images.</b> A set a contractor can price without queries is worth more to you than a beautiful render.",
  "Price the job accurately": "<b>Ambiguity is priced as risk.</b> We flag what is unresolved rather than drawing around it.",
  "Coordinate before we start on site": "<b>Issues grouped, prioritised and described</b> so your consultants can act without translating a four-hundred-line clash dump.",
  "Resolve something already on site": "<b>Fast and specific.</b> Tell us what is in dispute and we will model only what settles it.",
  "Win the tender": "<b>Documentation that removes the contractor's excuse to add contingency.</b>",
  "Present a thesis or jury": "<b>Jury dates do not move, so we schedule backwards from yours</b> and tell you honestly if it is not achievable.",
  "Build a portfolio for applications": "<b>Consistency across the set matters more than any single image.</b> One visual language reads as a designer with a point of view.",
  "Enter a competition": "<b>Competition work is scheduled backwards from submission</b>, with the composition locked early.",
  "Refresh a stalled campaign": "<b>Then the first question is why it stalled</b>, not how many new images to make. Usually the imagery answered the wrong question rather than answered it badly.",
  "Price and coordinate the build": "<b>Documentation and coordination, not imagery.</b> We will tell you if renders are not what this needs — that advice is free.",
  "Issue for tender or construction": "<b>A set that prices without queries</b> is worth more to your client than a beautiful one. Details developed to a buildable standard.",
  "Portfolio and practice marketing": "<b>Consistency across the set beats any single image.</b> One visual language reads as a practice with a position.",
  "Fit out a show unit or sales suite": "<b>The show unit is the sales tool</b>, so the specification and the imagery come from the same data and the build matches what buyers were shown.",
  "Pitch for new work": "<b>Turnaround beats polish.</b> First draft in 48 hours, white-label throughout, so it carries your name and not ours.",
  "Get planning or permit approval": "<b>Accuracy and restraint, assembled to the authority's checklist</b> rather than to our habits. Resubmissions cost a month and are usually avoidable.",
  "See it before I spend the money": "<b>The cheapest money you will spend on the project.</b> A change decided on an image costs one revision; the same change on site costs a programme.",
};
export const STAGE: Option[] = [
  { v: "Early idea", d: "A site, a brief, maybe a sketch" },
  { v: "Design in progress", d: "Drawings exist but are still changing" },
  { v: "Design frozen", d: "Set and ready to be drawn or rendered" },
  { v: "Already built", d: "Needs documenting or visualizing after the fact" },
  { v: "On site", d: "In construction now" },
];
export const STAGE_RS: Record<string, string> = {
  "Early idea": "<b>Earlier than you think is fine.</b> You need legible dimensions and a sense of audience — not a resolved design. Waiting until everything is settled is how deadlines get missed.",
  "Design in progress": "<b>How roughly half our work arrives.</b> We model to the latest information, flag what is missing, and update as decisions land.",
  "Design frozen": "<b>The cleanest possible start.</b> First draft within 48 hours, full set in five to seven working days.",
  "Already built": "<b>Entirely normal.</b> Studios use this to fill portfolio gaps and owners for refinancing or resale.",
  "On site": "<b>Then drawings matter more than images.</b> Documentation and coordination come first, and we will say so even if you came asking for renders.",
};
export const WHEN: Option[] = [
  { v: "Inside a week", d: "Fixed external date", t: "+35%" },
  { v: "Two to four weeks", d: "Our normal working window", t: "standard" },
  { v: "One to three months", d: "Planned ahead", t: "standard" },
  { v: "Beyond three months", d: "Early planning", t: "standard" },
  { v: "No fixed date", d: "Scoping and budgeting for now", t: "standard" },
];
export const WHEN_RS: Record<string, string> = {
  "Inside a week": "<b>Possible, and priced openly.</b> Compressed delivery means parallel production — the 35% premium is shown in your estimate right now rather than appearing later.",
  "Two to four weeks": "<b>Where the work is at its best.</b> Room for clay approval, one consolidated revision round, and delivery without anyone working through the night.",
  "One to three months": "<b>Ideal.</b> Long enough to catch the drawing conflicts early, which is where the real savings sit.",
  "Beyond three months": "<b>Worth starting now anyway.</b> The drawing review costs nothing and often changes what the brief should be.",
  "No fixed date": "<b>A scoped proposal is still free</b>, and it stays valid when the date firms up.",
};
export const DIAL: [string, string][] = [["+1", "US / CA"], ["+44", "UK"], ["+971", "UAE"], ["+61", "AU"], ["+353", "IE"], ["+49", "DE"], ["+33", "FR"], ["+92", "PK"], ["+966", "SA"], ["+974", "QA"], ["+65", "SG"], ["+91", "IN"], ["+27", "ZA"], ["+64", "NZ"], ["other", "Other"]];

export const BAND_RS = [
  "<b>We take single pieces of work and price them properly.</b> There is no minimum engagement — a first project of one or two images is how a good many of our long-term clients started.",
  "<b>A focused package.</b> Enough scope to build one model set and use it across more than one output, which is where the saving against commissioning separately begins.",
  "<b>Where most of our work sits.</b> Several services sharing one model, with the later deliverables costing a fraction of the first.",
  "<b>A full project package.</b> At this level the model set is the asset — imagery, film, plans and later phases all come from the same geometry.",
  "<b>Priced as a programme, not a series of jobs.</b> Phase two reuses everything built for phase one, agreed in writing up front rather than discovered later.",
];
export const CUR_RS = "<b>You will be quoted and invoiced in your own currency.</b> No conversion at your end, no exchange surprises between the proposal and the invoice — the figure we agree is the figure you pay.";

export const STEPS = ["role", "project", "svc", "goal", "stage", "when", "budget", "scope", "details"] as const;
export const RUSH_WHEN = "Inside a week";

/* attachments sent with the brief (email-size limits; large CAD files follow by secure link) */
export const ATTACH = {
  maxFiles: 5,
  maxTotalBytes: 4 * 1024 * 1024,
  ext: [".pdf", ".jpg", ".jpeg", ".png", ".webp"],
  accept: ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp",
};

/* field limits, enforced in the form and again on the server */
export const LIMITS = { name: 100, email: 254, company: 150, loc: 150, phone: 30, notes: 4000 };
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[0-9+()\-.\s]*$/;

export type Brief = {
  role: string | null;
  project: string | null;
  svc: string[];
  goal: string | null;
  stage: string | null;
  when: string | null;
  cur: string;
  band: number | null;
  qty: Record<string, number>;
  touched: boolean;
  name: string;
  email: string;
  company: string;
  loc: string;
  dial: string;
  phone: string;
  notes: string;
};

/* quantities actually proposed: the recommendation, with any line the visitor changed */
export function quantities(b: Pick<Brief, "svc" | "band" | "when" | "qty" | "touched">) {
  const auto = recommend(b.svc, b.band === null ? 2 : b.band, b.when === RUSH_WHEN);
  if (!b.touched) return auto;
  const o: Record<string, number> = {};
  b.svc.forEach((k) => (o[k] = b.qty[k] !== undefined ? b.qty[k] : auto[k]));
  return o;
}
export function bandText(cur: string, band: number | null, student: boolean) {
  if (band === null) return null;
  return CUR[cur].sym + " " + bandsFor(cur, student)[band];
}
export const plural = (n: number, u: string) => n + " " + u + (n === 1 ? "" : "s");
export const roleLabel = (role: string) => ROLE.find((r) => r.v === role)?.l || role;
