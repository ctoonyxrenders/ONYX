// src/app/services/_content/architecture-design/concept-design.ts
//
// All copy for /services/concept-design. Images come from the
// Sanity serviceMedia document with the slug "concept-design".

import type { ServiceContent } from "../../_types";

const conceptDesign: ServiceContent = {
  slug: "concept-design",

  meta: {
    title: "Concept Design | Onyx Renders LLC",
    description:
      "Early-stage design that establishes the logic of a project — massing, orientation, circulation and character — with enough visual clarity to take to a client, a board or a lender.",
  },

  hero: {
    eyebrow: "Architecture & Design — Concept Design",
    heading: ["The first idea,", "argued properly."],
    body: "Early-stage design that establishes the logic of a project — massing, orientation, circulation and character — with enough visual clarity to take to a client, a board or a lender.",
    stats: [
      { value: "2–4 wks", label: "Typical concept" },
      { value: "2–3", label: "Directions tested" },
      { value: "Included", label: "Concept visuals" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["The cheapest decisions in a", "project are the earliest ones."],
    lead: "Orientation, massing and circulation cost nothing to change on paper and a fortune to change on site. Concept work exists to spend time where time is still cheap.",
    blocks: [
      "It is also where most projects are won or lost commercially. A board approves a direction, a lender commits against it, a planning officer forms a first impression of it. The drawing that carries those moments has to be clear before it is beautiful.",
      { quote: "A concept is not a small version of the final design. It is the argument the final design will have to keep." },
      "We test two or three directions rather than defending one, because comparison is what makes a client confident rather than merely agreeable.",
    ],
  },

  receive: {
    heading: ["What a concept", "package contains."],
    items: [
      {
        title: "Site and brief analysis",
        body: "Orientation, access, views, daylight and constraints studied before any form is drawn, so the design answers the site instead of ignoring it.",
      },
      {
        title: "Massing options",
        body: "Two or three directions, each with its own logic, trade-offs and rough area schedule.",
      },
      {
        title: "Concept visuals",
        body: "Enough image quality to carry the idea without implying a level of detail that has not been decided.",
      },
      {
        title: "Area and yield indication",
        body: "Early numbers so the commercial conversation can start alongside the design one.",
      },
      {
        title: "Concept pack",
        body: "A document your client, board or lender can read without you in the room to explain it.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Concept work runs fast and visibly, with a decision point at the end of each stage rather than one long silence.",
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
      { title: "Deliverable", body: "Concept pack with drawings, analysis and visuals." },
      { title: "Formats", body: "PDF, DWG, SKP." },
      { title: "Turnaround", body: "Two to four weeks." },
      { title: "What we need", body: "Brief, site boundary, survey and any planning constraints." },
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

  // Written to match Exterior's section, adapted to concept work. Review.
  ready: {
    heading: ["You do not need a fixed brief", "to start a concept."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Concept work is where a brief gets sharpened, not where it has to arrive complete. A site boundary and an ambition are enough to begin; we study the site, tell you plainly what is missing, and let the options do the deciding. Waiting for certainty before starting is how the cheapest decisions become expensive ones.",
    ],
    points: [
      "A site boundary, a survey or a written brief is enough to get a real price.",
      "An open question about massing or use is normal. That is what the options are for.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Mixed-use site,", "feasibility concept."],
    lead: "A developer needed to test three massing options before committing to a scheme or a budget.",
    blocks: [
      "Three directions were developed with site analysis, indicative areas and concept visuals for each. The board chose one in a single meeting, and the chosen direction carried into full design without being revisited.",
    ],
    stats: [
      { value: "3 wks", label: "Delivery" },
      { value: "3", label: "Options tested" },
      { value: "1", label: "Board meeting" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Concept Design across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "How much detail is in a concept?",
        answer:
          "Enough to carry the idea without implying a level of detail that has not been decided: site and brief analysis, two or three massing options with a rough area schedule, and concept visuals, gathered in a pack your client, board or lender can read without you in the room.",
      },
      {
        question: "Why test more than one option?",
        answer:
          "Because comparison is what makes a client confident rather than merely agreeable. Each direction comes with its own logic, trade-offs and area schedule, so the choice is informed.",
      },
      {
        question: "Can the concept go straight to planning?",
        answer:
          "The concept sets the direction and the first impression a planning officer forms. When it is ready to go further, the chosen direction carries into developed design for submission through our Architectural Design service.",
      },
      {
        question: "Can you produce the visuals too?",
        answer:
          "Yes. Concept visuals are included, with enough image quality to carry the idea without implying detail that has not been decided.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
    ],
    related: ["master-planning", "architectural-design", "aerial-masterplan-visualization"],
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

export default conceptDesign;
