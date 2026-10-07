// src/app/services/_content/architecture-design/master-planning.ts
//
// All copy for /services/master-planning. Images come from the
// Sanity serviceMedia document with the slug "master-planning".

import type { ServiceContent } from "../../_types";

const masterPlanning: ServiceContent = {
  slug: "master-planning",

  meta: {
    title: "Master Planning | Onyx Renders LLC",
    description:
      "Masterplanning for residential, mixed-use and resort sites, resolving density, access, phasing and public realm against the commercial reality of a staged release.",
  },

  hero: {
    eyebrow: "Architecture & Design — Master Planning",
    heading: ["Sites planned for how", "they will actually be", "released."],
    body: "Masterplanning for residential, mixed-use and resort sites, resolving density, access, phasing and public realm against the commercial reality of a staged release.",
    stats: [
      { value: "4–8 wks", label: "Typical masterplan" },
      { value: "Phased", label: "Release-ready" },
      { value: "Reusable", label: "Site model" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A masterplan that ignores", "phasing is a drawing, not a plan."],
    lead: "Sites are rarely built at once. They are released in phases, each of which has to stand alone commercially, look complete while the rest is a construction site, and still add up to the original idea.",
    blocks: [
      "So phasing is designed, not applied afterwards. Access, amenity and outlook are resolved so that phase one does not depend on phase three for its appeal, and so that early buyers are not living inside a building site with no finished edge.",
      { quote: "Phase one has to feel finished while phase three is still a drawing." },
      "The site model we build is kept and reused, which is why later phases cost a fraction of the first.",
    ],
  },

  receive: {
    heading: ["What a masterplan", "engagement produces."],
    items: [
      {
        title: "Site analysis",
        body: "Topography, access, orientation, drainage and constraints mapped before any layout is drawn.",
      },
      {
        title: "Masterplan layout",
        body: "Plots, roads, open space and amenity resolved into a plan that holds together at every scale.",
      },
      {
        title: "Phasing strategy",
        body: "Staged release planned so each phase is complete, saleable and independent.",
      },
      {
        title: "Public realm and landscape",
        body: "Streets, squares and planting designed as part of the plan rather than filled in afterwards.",
      },
      {
        title: "Masterplan visuals",
        body: "Aerial views and coloured plans that explain the scheme to buyers, investors and committees.",
      },
      {
        title: "Reusable site model",
        body: "Maintained across phases, so later visuals and submissions start from something rather than nothing.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Masterplanning runs as a series of agreed decisions — analysis, layout, phasing, representation — each signed off before the next begins.",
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
      { title: "Deliverable", body: "Masterplan drawings, phasing strategy and visuals." },
      { title: "Formats", body: "DWG, PDF, JPG." },
      { title: "Turnaround", body: "Four to eight weeks depending on site size." },
      {
        title: "What we need",
        body: "Site survey, boundary, planning constraints and your target mix.",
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

  // Written to match Exterior's section, adapted to masterplanning. Review.
  ready: {
    heading: ["You do not need a fixed mix", "to start a masterplan."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most masterplans begin with a boundary, a survey and a commercial ambition that is still settling. We map the site, tell you plainly what is missing, and test the layout against your target mix as it firms up. Waiting until every number is final is how phasing gets bolted on rather than designed in.",
    ],
    points: [
      "A site boundary and a survey are enough to get a real price.",
      "An unsettled mix or phasing plan is normal. Working those out is part of the plan.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Hillside resort masterplan."],
    lead: "A sloping site needed planning for phased release without losing the views that justified the land price.",
    blocks: [
      "Topography drove the layout rather than limiting it. Three phases were planned so each had its own access, amenity and outlook, with aerial visuals and a coloured site plan produced from the same model.",
    ],
    stats: [
      { value: "7 wks", label: "Delivery" },
      { value: "3", label: "Phases" },
      { value: "1", label: "Reusable model" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Master Planning across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the planning submission answer.
    faqs: [
      {
        question: "Can you work on steep or difficult sites?",
        answer:
          "Yes. Topography, access, orientation and drainage are mapped before any layout is drawn. On a recent sloping resort site, the topography drove the layout rather than limiting it.",
      },
      {
        question: "Do you handle the planning submission?",
        answer:
          "We produce the masterplan drawings, coloured site plans and visuals a submission relies on, and keep the site model for later submissions. Tell us what your authority requires and the proposal will confirm the package.",
      },
      {
        question: "How does phase two pricing work?",
        answer:
          "The site model is kept and reused across phases, so later visuals and submissions start from something rather than nothing. That is why later phases cost a fraction of the first.",
      },
      {
        question: "Can you show the plan to investors?",
        answer:
          "Yes. Masterplan visuals — aerial views and coloured plans — are made to explain the scheme to buyers, investors and committees.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For landscape architects", href: "/who-we-help/architects" },
    ],
    related: ["aerial-masterplan-visualization", "concept-design", "architectural-design"],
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

export default masterPlanning;
