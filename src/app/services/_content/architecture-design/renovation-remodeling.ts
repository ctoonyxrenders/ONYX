// src/app/services/_content/architecture-design/renovation-remodeling.ts
//
// All copy for /services/renovation-remodeling. Images come from
// the Sanity serviceMedia document with the slug "renovation-remodeling".

import type { ServiceContent } from "../../_types";

const renovationRemodeling: ServiceContent = {
  slug: "renovation-remodeling",

  meta: {
    title: "Renovation & Remodeling | Onyx Renders LLC",
    description:
      "Design for extensions, refurbishments and remodels, with existing conditions surveyed and new work drawn clearly enough for a contractor to price and a client to approve.",
  },

  hero: {
    eyebrow: "Architecture & Design — Renovation & Remodeling",
    heading: ["Changes drawn", "properly before", "anything is demolished."],
    body: "Design for extensions, refurbishments and remodels, with existing conditions surveyed and new work drawn clearly enough for a contractor to price and a client to approve.",
    stats: [
      { value: "2–5 wks", label: "Typical scheme" },
      { value: "Before/after", label: "From one camera" },
      { value: "Surveyed", label: "Existing conditions" },
      { value: "48h", label: "First draft" },
    ],
  },

  brief: {
    heading: ["The risk in a renovation is", "everything you cannot see."],
    lead: "New builds start from nothing. Renovations start from a building that is rarely as drawn, if it was ever drawn at all, and every surprise found after demolition is priced as a variation.",
    blocks: [
      "So the existing building is recorded properly first. What is structural, what is movable, what is hiding behind the plaster. Only then is the new work designed, which is why our renovation drawings tend to get priced without a list of contractor queries attached.",
      { quote: "A variation agreed on site is always more expensive than a decision made on paper." },
      "Before and after views from the same camera do the rest. Most renovation disagreements end the moment both versions are visible side by side.",
    ],
  },

  receive: {
    heading: ["What a renovation", "engagement produces."],
    items: [
      {
        title: "Existing conditions drawings",
        body: "The building as it is, recorded from survey or your measurements rather than assumed.",
      },
      {
        title: "Proposed design",
        body: "New layout, openings and finishes resolved against what can actually be changed.",
      },
      {
        title: "Demolition information",
        body: "What goes and what stays, drawn clearly enough to price and to brief on site.",
      },
      {
        title: "Before and after visuals",
        body: "The same camera in existing and proposed condition, which settles most conversations in one image.",
      },
      {
        title: "Contractor-ready drawings",
        body: "Construction information at a level a builder can quote from without interpretation.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Record first, design second, show both. The sequence is what keeps renovation costs predictable.",
    ],
    steps: [
      {
        title: "Brief and site",
        body: "The brief, site information and any drawings you hold, reviewed before design starts. We tell you what is missing rather than assume it.",
      },
      {
        title: "Concept",
        body: "Options developed and presented with the reasoning behind each, so the decision is yours and informed.",
      },
      {
        title: "Development",
        body: "The chosen direction resolved into coordinated plans, sections and elevations.",
      },
      {
        title: "Handover",
        body: "Drawings issued in the formats you need, ready for visualization, documentation or tender.",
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
      {
        title: "Deliverable",
        body: "Existing and proposed drawings, demolition information and visuals.",
      },
      { title: "Formats", body: "DWG, PDF, JPG." },
      { title: "Turnaround", body: "Two to five weeks." },
      {
        title: "What we need",
        body: "Measured survey or careful dimensions, plus photographs of the existing building.",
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

  // Written to match Exterior's section, adapted to renovation work. Review.
  ready: {
    heading: ["You do not need measured drawings", "to start this conversation."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most renovations begin with a building that was never properly drawn and an idea of what should change. Careful dimensions and photographs are enough to start; we record what is there, tell you plainly what is missing, and design from fact rather than assumption. Waiting until every decision is made is how surprises end up being found after demolition.",
    ],
    points: [
      "Careful dimensions and a few photographs are enough to get a real price.",
      "An undecided layout is normal. Before and after views will help you choose.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Townhouse remodel."],
    lead: "A client wanted an open ground floor in a house with a structural spine that could not move.",
    blocks: [
      "Existing conditions were recorded, the new layout designed around what had to stay, and before and after views produced from identical cameras. Three contractors priced the package without a single clarification request.",
    ],
    stats: [
      { value: "4 wks", label: "Delivery" },
      { value: "3", label: "Quotes received" },
      { value: "0", label: "Pricing queries" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Renovation & Remodeling across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the structural changes answer.
    faqs: [
      {
        question: "I have no drawings of my existing house.",
        answer:
          "That is common. The existing building is recorded first, from a measured survey or careful dimensions plus photographs, so the new work is designed against what is actually there rather than assumed.",
      },
      {
        question: "Can you show before and after?",
        answer:
          "Yes. Before and after views come from the same camera, in existing and proposed condition, which settles most conversations in one image.",
      },
      {
        question: "Can you handle structural changes?",
        answer:
          "We record what is structural and design the new layout around what has to stay, as on a recent townhouse with a structural spine that could not move. Where a change needs structural calculations, tell us and your proposal will set out how that is covered.",
      },
      {
        question: "Will the drawings be enough to get quotes?",
        answer:
          "Yes. Contractor-ready drawings are prepared to a level a builder can quote from without interpretation. On a recent remodel, three contractors priced the package without a single clarification request.",
      },
    ],
    audiences: [
      { label: "For homeowners", href: "/who-we-help/homeowners" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: ["interior-design", "interior-visualization", "floor-plans-elevations"],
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

export default renovationRemodeling;
