// src/app/services/_content/architecture-design/space-planning.ts
//
// All copy for /services/space-planning. Images come from the
// Sanity serviceMedia document with the slug "space-planning".

import type { ServiceContent } from "../../_types";

const spacePlanning: ServiceContent = {
  slug: "space-planning",

  meta: {
    title: "Space Planning | Onyx Renders LLC",
    description:
      "Efficient, buildable layouts for residential, workplace and hospitality projects, tested against circulation, daylight, servicing and the commercial numbers that follow from them.",
  },

  hero: {
    eyebrow: "Architecture & Design — Space Planning",
    heading: ["Layouts that work", "before anything is", "specified."],
    body: "Efficient, buildable layouts for residential, workplace and hospitality projects, tested against circulation, daylight, servicing and the commercial numbers that follow from them.",
    stats: [
      { value: "1–3 wks", label: "Typical study" },
      { value: "2–3", label: "Layout options" },
      { value: "Net-to-gross", label: "Measured" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A plan is a commercial document", "before it is an architectural one."],
    lead: "Net-to-gross, unit mix and circulation efficiency decide what a building earns. They are set in the first week of planning and almost never revisited.",
    blocks: [
      "We study layouts against both: how the space works for the people in it, and what it yields for the person paying for it. Those two usually agree more than people expect, and where they do not, you should see the trade-off rather than inherit it.",
      { quote: "Half a percent of lost efficiency on a floorplate repeats on every floor, for the life of the building." },
      "Most of this work happens inside an existing grid or an existing building, which is where constraint makes the study worth paying for.",
    ],
  },

  receive: {
    heading: ["What a space planning", "study produces."],
    items: [
      {
        title: "Layout options",
        body: "Alternatives compared on usable area, circulation, daylight and buildability, not just drawn.",
      },
      {
        title: "Efficiency analysis",
        body: "Net-to-gross, unit mix and yield studied where the project is commercial.",
      },
      {
        title: "Circulation and servicing",
        body: "Routes, cores and service zones resolved early, while they can still move cheaply.",
      },
      {
        title: "Daylight and aspect study",
        body: "Which rooms get light and when, which quietly determines what sells first.",
      },
      {
        title: "Marked-up drawings",
        body: "Clear plans your team, client or contractor can work from immediately.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "A short, decisive engagement: options drawn, compared on numbers rather than taste, and resolved into one direction.",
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
      { title: "Deliverable", body: "Annotated layout drawings and a comparison study." },
      { title: "Formats", body: "DWG, PDF." },
      { title: "Turnaround", body: "One to three weeks." },
      {
        title: "What we need",
        body: "Existing plans or site boundary, the brief and your area requirements.",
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

  // Written to match Exterior's section, adapted to space planning. Review.
  ready: {
    heading: ["You do not need final areas", "to start a layout study."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most space planning starts with existing plans or a site boundary and a list of what has to fit. We study what you have, tell you plainly what is missing, and let the options show what the space can hold. Waiting for a fixed brief is how a plan's commercial numbers end up set by accident.",
    ],
    points: [
      "Existing plans or a site boundary are enough to get a real price.",
      "Unfixed area requirements are normal. The options will test them.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Residential floorplate,", "unit mix study."],
    lead: "A developer wanted more saleable area without moving the structural grid.",
    blocks: [
      "Three layouts were tested against the same grid and compared on net-to-gross, unit mix and aspect. The preferred option carried into design and the grid was never touched.",
    ],
    stats: [
      { value: "2 wks", label: "Delivery" },
      { value: "3", label: "Options" },
      { value: "0", label: "Structural changes" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Space Planning across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the regulations answer.
    faqs: [
      {
        question: "Can you work within an existing structure?",
        answer:
          "Yes. Most of this work happens inside an existing grid or an existing building. On a recent floorplate study, three layouts were tested against the same grid and the preferred option carried into design without the grid being touched.",
      },
      {
        question: "Do you check regulations?",
        answer:
          "Layouts are tested against circulation, daylight, servicing and buildability. Tell us where the project is and which standards apply, and the proposal will confirm what the study checks against.",
      },
      {
        question: "Will this lead into full design?",
        answer:
          "It can. The chosen direction carries straight into design through our Architectural Design or Interior Design services, and the marked-up drawings can be worked from immediately.",
      },
      {
        question: "Can you compare options on numbers?",
        answer:
          "Yes. Options are compared on usable area, circulation, daylight and buildability, with net-to-gross, unit mix and yield studied where the project is commercial.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
    ],
    related: ["interior-design", "floor-plans-elevations", "architectural-design"],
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

export default spacePlanning;
