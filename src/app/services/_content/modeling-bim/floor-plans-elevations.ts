// src/app/services/_content/modeling-bim/floor-plans-elevations.ts
//
// All copy for /services/floor-plans-elevations. Images come
// from the Sanity serviceMedia document with the slug "floor-plans-elevations".

import type { ServiceContent } from "../../_types";

const floorPlansElevations: ServiceContent = {
  slug: "floor-plans-elevations",

  meta: {
    title: "Floor Plans & Elevations | Onyx Renders LLC",
    description:
      "Technical plans, elevations and sections produced to professional standard, coordinated with the model and ready for permit, tender or marketing use.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — Plans & Elevations",
    heading: ["The drawing set", "everything else", "depends on."],
    body: "Technical plans, elevations and sections produced to professional standard, coordinated with the model and ready for permit, tender or marketing use.",
    stats: [
      { value: "3–5 days", label: "Typical package" },
      { value: "Coordinated", label: "With the model" },
      { value: "Permit-ready", label: "On request" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["Drawings that disagree with each other", "cost more than drawings that are late."],
    lead: "An elevation that no longer matches the plan it came from will be found by a contractor, at the worst possible moment, and priced accordingly.",
    blocks: [
      "Producing plans, sections and elevations from the model rather than drawing them separately removes that category of error entirely. Change the model, and the set stays consistent.",
      { quote: "Consistency is not a quality standard. It is a cost control." },
      "Schedules are extracted rather than typed, for the same reason.",
    ],
  },

  receive: {
    heading: ["What the package contains."],
    items: [
      {
        title: "Floor plans",
        body: "Dimensioned, annotated and coordinated across every level.",
      },
      {
        title: "Elevations and sections",
        body: "Produced from the model so they stay consistent with it and with each other.",
      },
      {
        title: "Schedules",
        body: "Door, window and finish schedules extracted and maintained as the model changes.",
      },
      {
        title: "Issue sets",
        body: "Drawings packaged and registered for each issue, so the record is defensible.",
      },
      {
        title: "Permit-ready option",
        body: "The same package developed to your authority's submission requirements.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Model first, drawings from it. The sequence is what keeps a package internally consistent.",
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
      { title: "Deliverable", body: "Technical drawing set and schedules." },
      { title: "Formats", body: "DWG, RVT, PDF." },
      { title: "Turnaround", body: "Three to five working days per package." },
      { title: "What we need", body: "A model or drawings, plus your drawing standards." },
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

  // Written to match Exterior's section, adapted to drawing packages. Review.
  ready: {
    heading: ["You do not need a finished model", "to start the drawing set."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most drawing packages start while the model is still changing. Because plans, sections and elevations come from the model rather than being drawn separately, the set stays consistent as it changes. Waiting for the model to freeze is how drawings end up rushed at the end of the programme.",
    ],
    points: [
      "A model or a set of drawings is enough to get a real price.",
      "A model still in development is normal. The drawings follow it as it changes.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Residential block,", "technical set."],
    lead: "A coordinated drawing package was needed across five levels, ready for tender.",
    blocks: [
      "Plans, elevations, sections and schedules were produced from the model and issued together. The set went to tender without a revision, which is rarer than it should be.",
    ],
    stats: [
      { value: "5 days", label: "Delivery" },
      { value: "5", label: "Levels" },
      { value: "0", label: "Revisions at issue" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Floor Plans & Elevations across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "Are these marketing plans?",
        answer:
          "They are technical drawings, dimensioned and annotated, that can also support marketing use. For furnished, textured plans made to sell a home, see our 3D & Marketing Floor Plans service.",
      },
      {
        question: "Do you produce schedules?",
        answer:
          "Yes. Door, window and finish schedules are extracted from the model rather than typed, and maintained as the model changes.",
      },
      {
        question: "Can this become a permit set?",
        answer:
          "Yes. The same package can be developed to your authority's submission requirements as a permit-ready option.",
      },
      {
        question: "Can you work from our model?",
        answer:
          "Yes. Send a model or drawings plus your drawing standards. Plans, elevations and sections are produced from the model, so the set stays consistent with it.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For construction", href: "/who-we-help/developers" },
      { label: "For developers", href: "/who-we-help/developers" },
    ],
    related: ["cad-drafting", "permit-drawing-sets", "3d-marketing-floor-plans"],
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

export default floorPlansElevations;
