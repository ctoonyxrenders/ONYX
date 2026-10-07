// src/app/services/_content/modeling-bim/architectural-3d-modeling.ts
//
// All copy for /services/architectural-3d-modeling. Images come
// from the Sanity serviceMedia document with the slug
// "architectural-3d-modeling".

import type { ServiceContent } from "../../_types";

const architectural3dModeling: ServiceContent = {
  slug: "architectural-3d-modeling",

  meta: {
    title: "Architectural 3D Modeling | Onyx Renders LLC",
    description:
      "Buildings and interiors modelled from CAD, Revit, PDFs or sketches, built clean enough for rendering, animation, coordination or real-time use without rework.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — Architectural Modeling",
    heading: ["Accurate models,", "ready for whatever", "comes next."],
    body: "Buildings and interiors modelled from CAD, Revit, PDFs or sketches, built clean enough for rendering, animation, coordination or real-time use without rework.",
    stats: [
      { value: "48h", label: "Clay for review" },
      { value: "Named", label: "Layered and organised" },
      { value: "Reusable", label: "Across outputs" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["Everything downstream inherits", "the model's mistakes."],
    lead: "A render, a film, a VR build and a coordination package can all come from one model, which is efficient right up until that model is wrong.",
    blocks: [
      "So accuracy is checked against the drawing set rather than against appearance. Where drawings conflict, we raise it before modelling rather than choosing silently, which is the single most common reason a render comes back wrong at draft stage.",
      { quote: "A model that looks right and measures wrong is the most expensive file in a project." },
      "Files are named, layered and organised to survive being handed to someone else, including you.",
    ],
  },

  receive: {
    heading: ["What a modelling", "engagement delivers."],
    items: [
      {
        title: "Building models",
        body: "Geometry modelled to correct dimensions from your drawing set, not approximated from images.",
      },
      {
        title: "Clay views",
        body: "Massing and cameras issued for approval before any material is applied.",
      },
      {
        title: "Cleaned imports",
        body: "CAD and Revit geometry rebuilt where it is not fit for rendering or real time.",
      },
      {
        title: "Organised scenes",
        body: "Naming, layering and standards maintained so the file survives a handover.",
      },
      {
        title: "Multi-format delivery",
        body: "One model, delivered in the formats your render, film or real-time pipeline needs.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Drawings read first and queried early; geometry second. The query stage is what prevents the expensive rebuild.",
    ],
    // As supplied; shared with BIM Modeling. Step 03 mentions clash
    // detection, which is BIM-specific. Review.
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
      { title: "Deliverable", body: "3D models and clay views." },
      { title: "Formats", body: "MAX, SKP, 3DM, FBX, OBJ." },
      { title: "Turnaround", body: "Three to seven working days depending on scale." },
      { title: "What we need", body: "CAD, Revit, SketchUp, Rhino or PDF drawings." },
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

  // Written to match Exterior's section, adapted to modelling. Review.
  ready: {
    heading: ["You do not need a final drawing set", "to start a model."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most models start from drawings that are still being revised. We read what you have, raise conflicts before modelling rather than choosing silently, and issue clay views for approval early, so changes land while they are cheap. Waiting for a frozen drawing set is how the model becomes the last thing on the programme.",
    ],
    points: [
      "CAD, PDFs or even sketches are enough to get a real price.",
      "Conflicting drawings are normal. We raise them before modelling, not after.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Office building,", "one model for three outputs."],
    lead: "A client needed stills, an animation and a real-time build, and did not want three model costs.",
    blocks: [
      "A single clean model was built and delivered in three formats, optimised appropriately for each. All three outputs were produced from it without rework.",
    ],
    stats: [
      { value: "5 days", label: "Delivery" },
      { value: "3", label: "Output formats" },
      { value: "1", label: "Model built" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Architectural 3D Modeling across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "What happens if our drawings conflict?",
        answer:
          "We raise it before modelling rather than choosing silently. Drawings are read first and queried early, which is what prevents the expensive rebuild.",
      },
      {
        question: "Can you model from a PDF or a sketch?",
        answer:
          "Yes. CAD, Revit, SketchUp, Rhino or PDF drawings all work, and sketches can be modelled too, with geometry built to correct dimensions rather than approximated from images.",
      },
      {
        question: "Do you deliver editable files?",
        answer:
          "Yes. Models are delivered in MAX, SKP, 3DM, FBX or OBJ, named, layered and organised to survive being handed to someone else, including you.",
      },
      {
        question: "Can the model be reused later?",
        answer:
          "Yes. One model can serve rendering, animation, coordination and real-time use. On a recent office building, a single model was delivered in three formats and used for all three outputs without rework.",
      },
    ],
    audiences: [
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: ["bim-modeling", "exterior-visualization", "product-furniture-3d-modeling"],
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

export default architectural3dModeling;
