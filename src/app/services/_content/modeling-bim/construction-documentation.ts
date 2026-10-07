// src/app/services/_content/modeling-bim/construction-documentation.ts
//
// All copy for /services/construction-documentation. Images come
// from the Sanity serviceMedia document with the slug
// "construction-documentation".

import type { ServiceContent } from "../../_types";

const constructionDocumentation: ServiceContent = {
  slug: "construction-documentation",

  meta: {
    title: "Construction Documentation | Onyx Renders LLC",
    description:
      "Full construction documentation: drawing sets, details, schedules and specifications developed to a buildable standard and coordinated with the model.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — Construction Documentation",
    heading: ["Drawings a contractor", "can build from."],
    body: "Full construction documentation: drawing sets, details, schedules and specifications developed to a buildable standard and coordinated with the model.",
    stats: [
      { value: "Per package", label: "Agreed programme" },
      { value: "Detail-level", label: "Assemblies resolved" },
      { value: "Coordinated", label: "With BIM" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["The test of a drawing set is how many", "questions it does not generate."],
    lead: "Contractors price risk. A set that leaves junctions unresolved gets priced with an allowance for the unknown, and you pay for the ambiguity whether or not it ever materialises.",
    blocks: [
      "Details here are developed to the point where they can be built, with waterproofing, thermal performance, fixings and tolerances resolved rather than indicated. That takes longer to produce and costs less to build.",
      { quote: "Every unresolved detail in a tender set becomes a line in a contractor's risk allowance." },
      "Because the same studio produced the model and often the design, documentation does not begin with a month of reverse-engineering.",
    ],
  },

  receive: {
    heading: ["What a documentation", "package contains."],
    items: [
      {
        title: "Drawing sets",
        body: "Construction drawings developed from the coordinated model, issued and registered properly.",
      },
      {
        title: "Assembly details",
        body: "Junctions, waterproofing, thermal line and fixings drawn to a buildable standard.",
      },
      {
        title: "Schedules",
        body: "Door, window, finish and fitting schedules maintained alongside the set.",
      },
      {
        title: "Material specification",
        body: "Finishes and assemblies specified with real product data rather than generic description.",
      },
      {
        title: "Issue management",
        body: "Revisions tracked, registered and recorded across the package.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Standards agreed, package built from the coordinated model, checked before each issue.",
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
      {
        title: "Deliverable",
        body: "Construction drawing set, details, schedules and specification.",
      },
      { title: "Formats", body: "RVT, DWG, PDF." },
      { title: "Turnaround", body: "Agreed per package and programme." },
      {
        title: "What we need",
        body: "Coordinated model or design drawings, plus project standards.",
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

  // Written to match Exterior's section, adapted to documentation. Review.
  ready: {
    heading: ["You do not need a finished model", "to start documentation."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Documentation often starts from design drawings rather than a finished model. Standards can be agreed now and the package built as the design settles, with every detail resolved before it is issued rather than indicated. Waiting for a perfect starting point is how tender dates slip.",
    ],
    points: [
      "Design drawings and your project standards are enough to get a real price.",
      "A model still in development is normal. Standards come first and the package follows the design.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Commercial fit-out,", "documentation package."],
    lead: "Three floors needed documenting for tender on a fixed programme.",
    blocks: [
      "Drawing set, details, schedules and specification were produced from the coordinated model. Three contractors priced it without submitting a single clarification request.",
    ],
    stats: [
      { value: "6 wks", label: "Delivery" },
      { value: "3", label: "Floors" },
      { value: "0", label: "Pricing queries" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Construction Documentation across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers. Conventions and signing are not stated anywhere on
    // this page, so those answers make no claim either way. Review all four
    // before launch.
    faqs: [
      {
        question: "Do you follow US or UK conventions?",
        answer:
          "Packages are produced to the project standards you supply. Tell us which conventions and code framework the project follows, and the proposal will confirm the package is scoped to them.",
      },
      {
        question: "Can you continue from our design?",
        answer:
          "Yes. Send your coordinated model or design drawings with your project standards, and the package is developed from them to a buildable standard.",
      },
      {
        question: "Who signs and seals?",
        answer:
          "Construction documents are signed and sealed by the licensed professional of record your jurisdiction requires. Tell us who that is on your project, or whether you need one, and the proposal will set out how sealing is handled.",
      },
      {
        question: "Can you also specify materials?",
        answer:
          "Yes. Finishes and assemblies are specified with real product data rather than generic description, and maintained alongside the drawing set.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For construction", href: "/who-we-help/developers" },
      { label: "For developers", href: "/who-we-help/developers" },
    ],
    related: ["permit-drawing-sets", "bim-modeling", "floor-plans-elevations"],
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

export default constructionDocumentation;
