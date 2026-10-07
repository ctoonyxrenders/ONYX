// src/app/services/_content/modeling-bim/cad-drafting.ts
//
// All copy for /services/cad-drafting. Images come from the
// Sanity serviceMedia document with the slug "cad-drafting".

import type { ServiceContent } from "../../_types";

const cadDrafting: ServiceContent = {
  slug: "cad-drafting",

  meta: {
    title: "CAD Drafting | Onyx Renders LLC",
    description:
      "Accurate CAD drafting from sketches, PDFs, scans or survey information, produced to your layer standards, title blocks and annotation conventions.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — CAD Drafting",
    heading: ["Clean drawings,", "drawn to a standard."],
    body: "Accurate CAD drafting from sketches, PDFs, scans or survey information, produced to your layer standards, title blocks and annotation conventions.",
    stats: [
      { value: "48h", label: "Typical sheet" },
      { value: "Your standards", label: "Layers and blocks" },
      { value: "Scan to CAD", label: "Supported" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["Drafting is invisible when it is right", "and expensive when it is not."],
    lead: "A drawing with inconsistent layers, stray geometry or guessed dimensions costs time at every stage that follows it, usually someone else's time.",
    blocks: [
      "We draft to your standards rather than ours. Send a template sheet and the output matches it. Where a scan is unclear or a dimension does not close, we mark a query instead of making a decision on your behalf.",
      { quote: "A drafter who guesses is more expensive than one who asks." },
      "Volume work runs on a fixed weekly output so you can plan around it rather than chase it.",
    ],
  },

  receive: {
    heading: ["What a drafting", "engagement delivers."],
    items: [
      {
        title: "Drawing production",
        body: "Plans, sections, elevations and details drafted to your standards.",
      },
      {
        title: "PDF and scan conversion",
        body: "Legacy or scanned drawings redrawn as live, editable CAD.",
      },
      {
        title: "Standards setup",
        body: "Layers, title blocks and annotation conventions adopted or established.",
      },
      {
        title: "Query schedule",
        body: "Anything ambiguous listed and confirmed with you rather than assumed.",
      },
      {
        title: "Drawing registers",
        body: "Revisions tracked and issued cleanly, so the record is reliable.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "A simple, repeatable rhythm with a fixed weekly output, which is what volume drafting actually needs.",
    ],
    // As supplied; shared with BIM Modeling. Step 03 mentions clash
    // detection, which does not apply to drafting. Review.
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
      { title: "Deliverable", body: "CAD drawing sets." },
      { title: "Formats", body: "DWG, DXF, PDF." },
      { title: "Turnaround", body: "48 hours to five days depending on volume." },
      {
        title: "What we need",
        body: "Sketches, PDFs, scans or survey data, plus your standards.",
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

  // Written to match Exterior's section, adapted to drafting. Review.
  ready: {
    heading: ["You do not need clean source drawings", "to start drafting."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most drafting starts from sketches, old PDFs or scans that are far from perfect. We work from what you have, mark a query wherever a scan is unclear or a dimension does not close, and confirm it with you rather than guessing. Waiting to tidy the source material first is how an archive stays unusable.",
    ],
    points: [
      "Sketches, PDFs or scans are enough to get a real price.",
      "Unclear scans are normal. Anything illegible goes on a query schedule, not into a guess.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Legacy drawing conversion."],
    lead: "A practice needed an archive of scanned drawings converted into usable CAD to current standards.",
    blocks: [
      "Forty-two sheets were redrawn to the practice's template with a query schedule covering everything illegible in the scans. The archive returned to active use.",
    ],
    stats: [
      { value: "3 wks", label: "Delivery" },
      { value: "42", label: "Sheets" },
      { value: "1", label: "Query schedule" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "CAD Drafting across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the Revit answer.
    faqs: [
      {
        question: "Can you follow our layer standards?",
        answer:
          "Yes. We draft to your standards rather than ours. Send a template sheet and the output matches its layers, title blocks and annotation conventions.",
      },
      {
        question: "How do you handle unclear scans?",
        answer:
          "Where a scan is unclear or a dimension does not close, we mark a query instead of making a decision on your behalf. Everything ambiguous goes on a query schedule and is confirmed with you.",
      },
      {
        question: "Can you handle large volumes?",
        answer:
          "Yes. Volume work runs on a fixed weekly output so you can plan around it. A recent archive of forty-two scanned sheets was redrawn to a practice's template in three weeks.",
      },
      {
        question: "Can you move the drawings into Revit later?",
        answer:
          "The drawings are delivered as live, editable DWG and DXF, the usual starting point for a Revit model. If you need that model, our BIM Modeling service can build it from them.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For construction", href: "/who-we-help/developers" },
      { label: "For developers", href: "/who-we-help/developers" },
    ],
    related: ["floor-plans-elevations", "bim-modeling", "permit-drawing-sets"],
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

export default cadDrafting;
