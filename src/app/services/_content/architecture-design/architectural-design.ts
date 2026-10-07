// src/app/services/_content/architecture-design/architectural-design.ts
//
// All copy for /services/architectural-design. Images come from
// the Sanity serviceMedia document with the slug "architectural-design".

import type { ServiceContent } from "../../_types";

const architecturalDesign: ServiceContent = {
  slug: "architectural-design",

  meta: {
    title: "Architectural Design | Onyx Renders LLC",
    description:
      "Full architectural design from brief to developed drawings, led by a registered architect, with visualization and documentation produced by the same team in the same room.",
  },

  hero: {
    eyebrow: "Architecture & Design — Architectural Design",
    heading: ["Designed by the", "studio that will also", "draw it."],
    body: "Full architectural design from brief to developed drawings, led by a registered architect, with visualization and documentation produced by the same team in the same room.",
    stats: [
      { value: "PCATP", label: "Registered architect" },
      { value: "4–10 wks", label: "Concept to drawings" },
      { value: "One team", label: "Design to permit" },
      { value: "Weekly", label: "Design reviews" },
    ],
  },

  brief: {
    heading: ["A design that cannot be", "documented is not finished."],
    lead: "Plenty of schemes look resolved until someone has to draw the junctions. Ours are tested against documentation as they develop, because the people who will produce that documentation sit in the same studio.",
    blocks: [
      "That changes what happens at the awkward moments. A roof-to-wall junction that cannot be built the way it is drawn gets caught in design, not in a contractor's query six months later. A material that will not behave as specified is replaced before it reaches a render, let alone a site.",
      { quote: "The gap between a design that presents well and a design that builds well is where most project cost hides." },
      "We work selectively and take a limited number of design projects at a time. It is the only way to give a scheme the attention it needs while the rest of the studio is delivering.",
    ],
  },

  receive: {
    heading: ["What a design engagement", "actually produces."],
    items: [
      {
        title: "Concept options",
        body: "Two or three directions developed from the brief and site, each presented with its reasoning and its trade-offs, so the choice is yours and informed.",
      },
      {
        title: "Developed design",
        body: "Plans, sections and elevations resolved into a coordinated package that the next stage can work from without rebuilding it.",
      },
      {
        title: "Design coordination",
        body: "Structure, services and interiors reconciled during design rather than after it, which is where that reconciliation is cheap.",
      },
      {
        title: "Visualization alongside",
        body: "Key decisions tested in render as they are made. Material choices stop being arguments once everyone can see them.",
      },
      {
        title: "Documentation-ready output",
        body: "Drawings structured so documentation can begin immediately, in your formats and standards.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Design here runs in visible stages with a decision at the end of each, so nobody discovers a direction three weeks after it was set.",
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
      { title: "Deliverable", body: "Concept pack, developed design package and coordinated drawings." },
      { title: "Formats", body: "RVT, DWG, PDF, SKP." },
      { title: "Turnaround", body: "Four to ten weeks depending on scale and planning requirements." },
      { title: "What we need", body: "Brief, site information, survey and any existing drawings." },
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

  // Written to match Exterior's section, adapted to design work. Review.
  ready: {
    heading: ["You do not need a finished brief", "to start this conversation."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Many design projects begin with little more than a site and an ambition. We review the brief, the site information and anything you already hold, tell you plainly what is missing, and develop the rest with you. The alternative — waiting until every decision is made — is how good sites sit idle.",
    ],
    points: [
      "A site plan, a sketch or a written brief is enough to get a real price.",
      "An unresolved brief is normal. Concept options exist to help you decide.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Private residence,", "concept to permit."],
    lead: "A client with a sloping site, a tight budget and a permit deadline that could not move.",
    blocks: [
      "Concept through developed design in six weeks, renders produced alongside so the client could approve materials without samples, then a submission package prepared to the authority's checklist. The permit was granted without a resubmission, which is where most residential programmes lose a month.",
    ],
    stats: [
      { value: "10 wks", label: "Concept to permit" },
      { value: "1", label: "Team throughout" },
      { value: "0", label: "Resubmissions" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Architectural Design across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "Can you take over a scheme another architect started?",
        answer:
          "Yes. Send the brief, site information and the drawings you hold. We review them before design starts and tell you what is missing rather than assume it.",
      },
      {
        question: "Who is responsible for the design?",
        answer:
          "Every design engagement is led by a registered architect, with visualization and documentation produced by the same team in the same room.",
      },
      {
        question: "Can you handle the visuals and documentation too?",
        answer:
          "Yes. Key decisions are tested in render as they are made, and drawings are structured so documentation can begin immediately, in your formats and standards.",
      },
      {
        question: "How involved will we be?",
        answer:
          "Design runs in visible stages with a decision at the end of each, and weekly design reviews. Concept options are presented with their reasoning, so every choice is yours and informed.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: ["concept-design", "exterior-visualization", "construction-documentation"],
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

export default architecturalDesign;
