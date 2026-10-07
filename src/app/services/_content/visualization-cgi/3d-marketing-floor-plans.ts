// src/app/services/_content/visualization-cgi/3d-marketing-floor-plans.ts
//
// All copy for /services/3d-marketing-floor-plans. Images come
// from the Sanity serviceMedia document with the slug
// "3d-marketing-floor-plans".

import type { ServiceContent } from "../../_types";

const marketingFloorPlans3d: ServiceContent = {
  slug: "3d-marketing-floor-plans",

  meta: {
    title: "3D & Marketing Floor Plans | Onyx Renders LLC",
    description:
      "Furnished, coloured 2D and 3D marketing plans that explain a unit at a glance, rather than technical line drawings that need an agent standing next to them.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Floor Plans",
    heading: ["Floor plans a buyer", "can actually read."],
    body: "Furnished, coloured 2D and 3D marketing plans that explain a unit at a glance, rather than technical line drawings that need an agent standing next to them.",
    stats: [
      { value: "3–5 days", label: "Typical set" },
      { value: "2D & 3D", label: "Both supplied" },
      { value: "Per type", label: "Reusable files" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["Most buyers cannot read a technical", "plan, and will not say so."],
    lead: "They look, nod, and leave without understanding the unit they were shown. A marketing plan exists to remove that moment from your sales process.",
    blocks: [
      "Furniture at the right scale, colour that separates rooms, and a key that shows where the unit sits in the building. These are small decisions, and together they decide whether a buyer pictures themselves in a space or moves on to the next listing.",
      { quote: "A plan a buyer has to decode is a plan they stop looking at." },
      "Every type is built as a reusable file, so when a layout changes you get a revision rather than a re-draw.",
    ],
  },

  receive: {
    heading: ["What a plan set includes."],
    items: [
      {
        title: "3D doll's-house plans",
        body: "Furnished, shaded layouts that explain a unit without any drawing literacy.",
      },
      {
        title: "Coloured 2D plans",
        body: "Clean marketing plans with furniture, dimensions and unit data in your brand's style.",
      },
      {
        title: "Full unit-type sets",
        body: "Every type in one consistent style, ready for a complete price list.",
      },
      {
        title: "Site and floor keys",
        body: "Where the unit sits in the building or on the site, which is the first thing a buyer asks.",
      },
      {
        title: "Reusable source files",
        body: "So a layout change becomes a quick revision rather than a new commission.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Fast, repeatable and consistent: one style agreed, then applied across every unit type without drift.",
    ],
    steps: [
      {
        title: "Brief and drawings",
        body: "Your CAD, Revit, PDFs and references reviewed, ambiguities flagged, and scope confirmed before a single view is priced.",
      },
      {
        title: "Clay and cameras",
        body: "Geometry and context modelled, angles issued as clay views. This is the approval that protects your schedule.",
      },
      {
        title: "Material and light",
        body: "Finishes, lighting and entourage resolved, issued as a draft for one consolidated round of comments.",
      },
      {
        title: "Delivery",
        body: "Every agreed format delivered together, with the model archived so later phases cost a fraction of the first.",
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
      { title: "Deliverable", body: "2D and 3D marketing plans." },
      { title: "Formats", body: "JPG, PDF, vector on request." },
      { title: "Turnaround", body: "Three to five working days per set." },
      { title: "What we need", body: "CAD or PDF plans and your unit schedule." },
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

  // Written to match Exterior's section, adapted to marketing plans. Review.
  ready: {
    heading: ["You do not need a final unit schedule", "to start the plans."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most plan sets start while layouts are still being adjusted. The visual style can be agreed now and applied to each type as it settles, and every type is built as a reusable file, so a layout change is a revision rather than a re-draw. Waiting for every type to be final is how plans miss the brochure.",
    ],
    points: [
      "CAD or PDF plans and a unit schedule are enough to get a real price.",
      "Layouts still changing are normal. Each type is revised, not redrawn.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Apartment release, plan set."],
    lead: "Eleven unit types needed presenting consistently across a brochure and a portal listing.",
    blocks: [
      "2D and 3D plans were produced for every type in a single visual style, with floor keys and unit data, inside a week. The set was used unchanged across brochure, portal and the sales suite.",
    ],
    stats: [
      { value: "5 days", label: "Delivery" },
      { value: "11", label: "Unit types" },
      { value: "2", label: "Plan formats" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "3D & Marketing Floor Plans across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "Can you match our brochure style?",
        answer:
          "Yes. One style is agreed first, in your brand's style, then applied across every unit type without drift.",
      },
      {
        question: "Do you include dimensions and areas?",
        answer:
          "Yes. Coloured 2D plans carry furniture, dimensions and unit data, and full sets are ready for a complete price list.",
      },
      {
        question: "Can plans be updated if a type changes?",
        answer:
          "Yes. Every type is built as a reusable file, so when a layout changes you get a revision rather than a re-draw.",
      },
      {
        question: "Do you do technical drawings too?",
        answer:
          "Yes, as a separate service. Dimensioned technical plans, elevations and sections for permit, tender or construction come from our Floor Plans & Elevations service.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For construction", href: "/who-we-help/developers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
    ],
    related: ["floor-plans-elevations", "real-estate-visualization", "interior-visualization"],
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

export default marketingFloorPlans3d;
