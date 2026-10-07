// src/app/services/_content/modeling-bim/bim-modeling.ts
//
// All copy for /services/bim-modeling. Images come from the
// Sanity serviceMedia document with the slug "bim-modeling".

import type { ServiceContent } from "../../_types";

const bimModeling: ServiceContent = {
  slug: "bim-modeling",

  meta: {
    title: "BIM Modeling | Onyx Renders LLC",
    description:
      "Revit models built to agreed LOD with families, templates and shared parameters maintained properly, plus clash detection against structural and MEP input.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — BIM Modeling",
    heading: ["Coordinated models", "the whole team can", "build from."],
    body: "Revit models built to agreed LOD with families, templates and shared parameters maintained properly, plus clash detection against structural and MEP input.",
    stats: [
      { value: "LOD 100–400", label: "As agreed" },
      { value: "Weekly", label: "Clash cycle" },
      { value: "ISO 19650", label: "Standards aligned" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A clash caught on screen costs an hour.", "On site it costs a change order."],
    lead: "That ratio is the entire argument for coordination, and it is why this work is worth doing properly rather than quickly.",
    blocks: [
      "Our models are built by people who have produced construction documentation, which shows up in the parts that are easy to fake: families that behave correctly, parameters that schedule properly, and geometry that survives being handed to another discipline.",
      { quote: "Anyone can produce a model. The question is whether it still works when someone else opens it." },
      "Issue reports are written for the consultants who have to act on them, not as a raw clash dump with four hundred entries and no priority.",
    ],
  },

  receive: {
    heading: ["What a BIM", "engagement delivers."],
    items: [
      {
        title: "Model build",
        body: "Geometry built or rebuilt to the agreed level of development, in your template or one we set up.",
      },
      {
        title: "Clash detection",
        body: "Architectural models coordinated against structural and MEP input on an agreed cycle.",
      },
      {
        title: "Issue reporting",
        body: "Clashes grouped, prioritised and described, so your consultants can act without translating.",
      },
      {
        title: "Families and parameters",
        body: "Project standards maintained so your team inherits a clean model rather than a liability.",
      },
      {
        title: "Schedules and quantities",
        body: "Extracts for procurement and cost planning, kept current as the model changes.",
      },
      {
        title: "Federated model",
        body: "A single coordinated model your whole team can reference.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Standards agreed in writing, then a predictable weekly rhythm of build, check and issue.",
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
      { title: "Deliverable", body: "Revit models, clash reports, schedules, federated model." },
      { title: "Formats", body: "RVT, IFC, NWD, PDF." },
      { title: "Turnaround", body: "Agreed per package, with a weekly coordination cycle." },
      {
        title: "What we need",
        body: "Existing models or drawings, discipline models and your project standards.",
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

  // Written to match Exterior's section, adapted to BIM work. Review.
  ready: {
    heading: ["You do not need complete models", "to start coordinating."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most coordination starts while discipline models are still arriving. Standards and LOD can be agreed in writing now, and the weekly cycle picks up each model as it lands, with queries raised as they arise. Waiting until every discipline is complete is how clashes get found on site instead of on screen.",
    ],
    points: [
      "Existing models or drawings and your project standards are enough to get a real price.",
      "Discipline models still in progress are normal. The weekly cycle absorbs them as they land.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Mixed-use tower,", "coordination package."],
    lead: "Architectural, structural and MEP models needed coordinating before the package went out to tender.",
    blocks: [
      "A weekly clash cycle was run with grouped, prioritised issue reports. By tender the register was closed, and the contractor priced without the usual allowance for coordination risk.",
    ],
    stats: [
      { value: "LOD 350", label: "Model standard" },
      { value: "Weekly", label: "Clash cycle" },
      { value: "0", label: "Open clashes at tender" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "BIM Modeling across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially consultant contact and overflow.
    faqs: [
      {
        question: "Can you work inside our standards?",
        answer:
          "Yes. Models are built in your template or one we set up, and LOD, naming, templates and the disciplines we coordinate against are agreed in writing before work starts.",
      },
      {
        question: "Do you coordinate with other consultants directly?",
        answer:
          "Issue reports are written for the consultants who have to act on them, grouped and prioritised so they can act without translating. Whether we contact them directly or through your team is agreed at the start, alongside the standards.",
      },
      {
        question: "Can you take overflow capacity only?",
        answer:
          "Yes. Work is agreed per package, so we can take a defined part of a model or a coordination cycle alongside your team, inside your standards.",
      },
      {
        question: "What LOD do we need?",
        answer:
          "Anything from LOD 100 to 400, agreed at the start. The right level depends on what the model has to do next; a recent tender coordination package was built to LOD 350.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: ["construction-documentation", "architectural-3d-modeling", "cad-drafting"],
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

export default bimModeling;
