// src/app/services/_content/architecture-design/interior-design.ts
//
// All copy for /services/interior-design. Images come from the
// Sanity serviceMedia document with the slug "interior-design".

import type { ServiceContent } from "../../_types";

const interiorDesign: ServiceContent = {
  slug: "interior-design",

  meta: {
    title: "Interior Design | Onyx Renders LLC",
    description:
      "Space planning, material and finish specification and interior detailing, delivered with photoreal visuals so a client approves the room rather than imagining it.",
  },

  hero: {
    eyebrow: "Architecture & Design — Interior Design",
    heading: ["Interiors specified,", "drawn and rendered", "by one team."],
    body: "Space planning, material and finish specification and interior detailing, delivered with photoreal visuals so a client approves the room rather than imagining it.",
    stats: [
      { value: "3–6 wks", label: "Typical scheme" },
      { value: "Real data", label: "Specified finishes" },
      { value: "Included", label: "Scheme visuals" },
      { value: "48h", label: "First draft" },
    ],
  },

  brief: {
    heading: ["Most interior disputes are about", "something nobody could picture."],
    lead: "A client approves a mood board, then rejects the room. Not because the design changed, but because the board was never the thing being approved.",
    blocks: [
      "Specifying and visualizing in the same studio closes that gap. The finish schedule and the render come from the same data, so what the client signs off is what the contractor receives, down to the fabric and the lighting temperature.",
      { quote: "A finish rejected in an image costs one revision. The same finish rejected on site costs a programme." },
      "It also means your scheme is documented as it is designed, rather than reverse-engineered from a render afterwards.",
    ],
  },

  receive: {
    heading: ["What an interior", "engagement produces."],
    items: [
      {
        title: "Space planning",
        body: "Layouts resolved against how the space will be used, not only how it will be photographed.",
      },
      {
        title: "Material and finish specification",
        body: "Finishes selected with real product data, considering cost, durability and lead time rather than appearance alone.",
      },
      {
        title: "Joinery and detail design",
        body: "Built-in elements drawn to a standard a joiner can price without a dozen questions.",
      },
      {
        title: "Lighting design",
        body: "Fittings, levels and temperature planned, then shown in render in both daylight and evening conditions.",
      },
      {
        title: "Presentation visuals",
        body: "Each scheme rendered so the client decides from an image instead of a sample board.",
      },
      {
        title: "Finish schedules",
        body: "Documented room by room, consistent with the drawings and the visuals.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Design, specification and visualization run together rather than in sequence, which is why sign-off arrives in one meeting instead of four.",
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
      { title: "Deliverable", body: "Layouts, finish schedules, joinery details and visuals." },
      { title: "Formats", body: "DWG, PDF, JPG, XLSX schedules." },
      { title: "Turnaround", body: "Three to six weeks depending on the number of rooms." },
      {
        title: "What we need",
        body: "Floor plans, ceiling heights, photographs of the existing space and a brief.",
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

  // Written to match Exterior's section, adapted to interior work. Review.
  ready: {
    heading: ["You do not need a finished scheme", "to start this conversation."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most interior projects begin with a space, a few photographs and a sense of how it should work. We review what you have, tell you plainly what is missing, and resolve the rest in renders you can react to. Waiting until every finish is chosen is how rooms end up being decided on site.",
    ],
    points: [
      "Floor plans and a few photographs are enough to get a real price.",
      "Undecided finishes are normal. We will render options rather than wait.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Apartment interiors,", "developer show units."],
    lead: "Three unit types needed designing, specifying and visualizing before the show apartments were built.",
    blocks: [
      "Layouts, finish schedules and joinery details were produced alongside nine renders covering every unit type. The show units were built directly from the package with no interpretation drawings required.",
    ],
    stats: [
      { value: "6 wks", label: "Delivery" },
      { value: "3", label: "Unit types" },
      { value: "9", label: "Renders" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Interior Design across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially procurement and brand standards.
    faqs: [
      {
        question: "Do you procure furniture?",
        answer:
          "We specify furniture, fittings and finishes using real product data, with cost, durability and lead time considered, and document them room by room. If you also need procurement support, tell us and your proposal will confirm what we can take on.",
      },
      {
        question: "Can you work from photographs only?",
        answer:
          "Photographs help, but layouts and joinery need floor plans and ceiling heights to be drawn to real dimensions. If plans are missing, we will tell you what is needed before quoting.",
      },
      {
        question: "Can you work to an operator or brand standard?",
        answer:
          "Yes. Send the standard with the brief. Finishes and details are specified against it, and anything that conflicts is flagged before design starts rather than assumed.",
      },
      {
        question: "Will the render match what gets built?",
        answer:
          "The finish schedule and the render come from the same data, so what the client signs off is what the contractor receives, down to the fabric and the lighting temperature.",
      },
    ],
    audiences: [
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
      { label: "For developers", href: "/who-we-help/developers" },
    ],
    related: ["interior-visualization", "space-planning", "renovation-remodeling"],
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

export default interiorDesign;
