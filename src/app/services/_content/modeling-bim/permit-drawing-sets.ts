// src/app/services/_content/modeling-bim/permit-drawing-sets.ts
//
// All copy for /services/permit-drawing-sets. Images come from
// the Sanity serviceMedia document with the slug "permit-drawing-sets".

import type { ServiceContent } from "../../_types";

const permitDrawingSets: ServiceContent = {
  slug: "permit-drawing-sets",

  meta: {
    title: "Permit Drawing Sets | Onyx Renders LLC",
    description:
      "Permit and planning drawing sets assembled to your authority's requirements, with the compliance information reviewers look for included rather than requested later.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — Permit Sets",
    heading: ["Submission packages", "prepared properly the", "first time."],
    body: "Permit and planning drawing sets assembled to your authority's requirements, with the compliance information reviewers look for included rather than requested later.",
    stats: [
      { value: "1–3 wks", label: "Typical set" },
      { value: "Authority", label: "Format matched" },
      { value: "Checked", label: "Before issue" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A resubmission costs a month, and", "it is almost always avoidable."],
    lead: "Most rejections are not about the design. They are about a missing calculation, an unclear setback or a drawing that does not follow the format the authority asked for.",
    blocks: [
      "So we work from the authority's own checklist rather than from habit, and confirm anything ambiguous before issue rather than after rejection. It is unglamorous work, and it is where the time is saved.",
      { quote: "Reviewers are not looking for a reason to approve. They are looking for what is missing." },
      "If comments do come back, we prepare the revisions and the responses as part of the same engagement.",
    ],
  },

  receive: {
    heading: ["What a permit", "package contains."],
    items: [
      {
        title: "Submission drawings",
        body: "Plans, elevations, sections and site information in the required format and scale.",
      },
      {
        title: "Compliance information",
        body: "Area calculations, setbacks, egress and the data your reviewer will ask for.",
      },
      {
        title: "Supporting details",
        body: "Assembly and junction details where the authority requires them.",
      },
      {
        title: "Checklist review",
        body: "The package checked against the authority's published requirements before issue.",
      },
      {
        title: "Revision support",
        body: "Responses and revised drawings prepared if comments come back.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Checklist first, drawings second, review before issue. The sequence is deliberately conservative.",
    ],
    steps: [
      {
        title: "Scope and standards",
        body: "LOD, naming, templates and the disciplines we coordinate against, all agreed in writing before work starts.",
      },
      {
        title: "Build",
        body: "Models or drawings produced from your information, with queries raised as they arise rather than saved for the end.",
      },
      {
        title: "Check",
        body: "Internal review and clash detection on the agreed cycle, with issues reported in a form your consultants can act on.",
      },
      {
        title: "Issue",
        body: "Deliverables issued with revisions tracked, registered and recorded.",
      },
    ],
  },

  inlineCta: {
    text: "Drawings ready? Send them and we will tell you exactly what this should be.",
    note: "No commitment. A scoped proposal with price and timeline within 24 hours.",
    action: { label: "Request a Proposal", href: "/studio/#scheduleCall" },
  },

  terms: {
    heading: ["Agreed before", "we start, and not", "renegotiated halfway."],
    items: [
      { title: "Deliverable", body: "Permit submission package." },
      { title: "Formats", body: "PDF, DWG, RVT." },
      { title: "Turnaround", body: "One to three weeks depending on authority." },
      {
        title: "What we need",
        body: "Design drawings, site information and the authority's submission checklist.",
      },
      {
        title: "Revisions",
        body: "Unlimited within the agreed delivery phase, agreed at the start rather than negotiated later.",
      },
      {
        title: "Confidentiality",
        body: "NDA on request. White-label delivery available, so the work can carry your practice's name.",
      },
    ],
  },

  // Written to match Exterior's section, adapted to permit work. Review.
  ready: {
    heading: ["You do not need a final design", "to start the permit set."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most permit packages are scoped while the design is still being finalised. The authority's checklist can be reviewed now, so anything a reviewer will ask for is planned into the drawings rather than added later. Waiting until the design is frozen is how a submission gets rushed and a resubmission follows.",
    ],
    points: [
      "Design drawings and site information are enough to get a real price.",
      "Open questions on the checklist are normal. We confirm them before issue, not after.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Residential permit submission."],
    lead: "An authority with strict formatting rules and a history of rejecting first submissions.",
    blocks: [
      "The package was assembled against their published checklist, with compliance data and details included from the start. Approved without a resubmission.",
    ],
    stats: [
      { value: "2 wks", label: "Delivery" },
      { value: "1", label: "Submission" },
      { value: "0", label: "Resubmissions" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Permit Drawing Sets across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers. Submitting on a client's behalf and signing are not
    // stated anywhere on this page, so those answers make no claim either
    // way. Review all four before launch.
    faqs: [
      {
        question: "Do you know our local requirements?",
        answer:
          "We work from your authority's own published checklist rather than from habit, and confirm anything ambiguous before issue. Send the checklist with your enquiry and the proposal will be scoped against it.",
      },
      {
        question: "Do you submit on our behalf?",
        answer:
          "We prepare the complete submission package. Who lodges it with the authority is agreed at the start; if you would like us to handle it, tell us and the proposal will confirm what is possible.",
      },
      {
        question: "What if comments come back?",
        answer:
          "We prepare the revisions and the responses as part of the same engagement, so comments do not restart the process.",
      },
      {
        question: "Who signs the drawings?",
        answer:
          "Drawings are signed or stamped by the licensed professional of record your authority requires. Tell us who that is on your project, or whether you need one, and the proposal will set out how signing is handled.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
    ],
    related: ["construction-documentation", "floor-plans-elevations", "bim-modeling"],
  },

  closingCta: {
    heading: ["Send the drawings.", "We will tell you what", "this should be."],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
    note: "4 quick questions. Scoped proposal with price and timeline within 24 hours.",
  },
};

export default permitDrawingSets;
