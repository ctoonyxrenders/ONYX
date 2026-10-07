// src/app/services/_content/visualization-cgi/aerial-masterplan-visualization.ts
//
// All copy for /services/aerial-masterplan-visualization. Images 
// come from the Sanity serviceMedia document with the slug
// "aerial-masterplan-visualization".

import type { ServiceContent } from "../../_types";

const aerialMasterplanVisualization: ServiceContent = {
  slug: "aerial-masterplan-visualization",

  meta: {
    title: "Aerial & Masterplan Visualization | Onyx Renders LLC",
    description:
      "Aerial views, coloured site plans and masterplan imagery that explain scale, phasing and context to buyers, investors and committees who do not read drawings.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Aerial & Masterplan",
    heading: ["The whole", "development,", "understood at a", "glance."],
    body: "Aerial views, coloured site plans and masterplan imagery that explain scale, phasing and context to buyers, investors and committees who do not read drawings.",
    stats: [
      { value: "2–3 wks", label: "Masterplan set" },
      { value: "Phased", label: "Release-ready" },
      { value: "4K+", label: "Print resolution" },
      { value: "Reusable", label: "Site model" },
    ],
  },

  brief: {
    heading: ["Scale is the hardest thing to explain", "and the easiest thing to get wrong."],
    lead: "A masterplan drawing tells an expert everything and a buyer almost nothing. One aerial view, taken from the right height and angle, does the opposite.",
    blocks: [
      "Which angle depends on the argument. Investors need to see the whole holding and its connections. Buyers need to see the part they would live in and why it is pleasant. Committees need to see how the scheme meets what is already there. The same site needs different views for each.",
      { quote: "An aerial is not a picture of a site. It is an answer to a question someone has already asked." },
      "Context is modelled from survey, photography and city data rather than approximated, because a masterplan judged in a wrong context is judged wrongly.",
    ],
  },

  receive: {
    heading: ["What a masterplan", "set includes."],
    items: [
      {
        title: "Aerial hero views",
        body: "The site in full context, from the angle that explains the scheme fastest.",
      },
      {
        title: "Coloured site plans",
        body: "Plans a non-technical reader understands immediately, in your brand's palette.",
      },
      {
        title: "Phasing diagrams",
        body: "Staged release shown clearly enough for a sales team to explain without notes.",
      },
      {
        title: "Context modelling",
        body: "Surroundings modelled from survey, photography and available city data.",
      },
      {
        title: "Infrastructure views",
        body: "Access, parking and circulation shown where committees and investors will ask about them.",
      },
      {
        title: "Reusable site model",
        body: "Maintained across phases, so each later release costs a fraction of the first.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Context and massing first, approved as clay. Everything expensive happens after that approval, not before it.",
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
      { title: "Deliverable", body: "Aerial stills and plans, 4K minimum." },
      { title: "Formats", body: "JPG, TIFF, PDF for plans." },
      { title: "Turnaround", body: "Two to three weeks for a masterplan set." },
      { title: "What we need", body: "Masterplan drawings, survey and phasing information." },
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

  // Written to match Exterior's section, adapted to masterplan visuals. Review.
  ready: {
    heading: ["You do not need a final masterplan", "to start the visuals."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most aerial sets are planned while the masterplan is still moving. Context and massing are modelled and approved as clay first, so the cameras can be fixed while the layout settles and the expensive stages wait until it has. Waiting for a final masterplan is how an investor meeting arrives before the images do.",
    ],
    points: [
      "Masterplan drawings and a survey are enough to get a real price.",
      "A layout still changing is normal. Context and cameras can be approved first.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Lakeside masterplan,", "investor round."],
    lead: "A developer needed to explain a large mixed-use plan in a single investor meeting.",
    blocks: [
      "An aerial sequence was planned from the whole holding down to its key public spaces, with a coloured site plan and a ninety-second flyover produced from the same model. The presentation was delivered on schedule.",
    ],
    stats: [
      { value: "4 wks", label: "Delivery" },
      { value: "6", label: "Aerial views" },
      { value: "1", label: "Flyover" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Aerial & Masterplan Visualization across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "How accurate is the surrounding context?",
        answer:
          "Context is modelled from survey, photography and available city data rather than approximated, because a masterplan judged in a wrong context is judged wrongly.",
      },
      {
        question: "Can you show phasing?",
        answer:
          "Yes. Phasing diagrams show staged release clearly enough for a sales team to explain without notes, and the site model is maintained across phases.",
      },
      {
        question: "Can you start before the masterplan is final?",
        answer:
          "Yes. Context and massing are approved as clay first, and everything expensive happens after that approval, so the work can begin while the layout is still settling.",
      },
      {
        question: "Can you produce the flyover too?",
        answer:
          "Yes. On a recent lakeside masterplan, a ninety-second flyover was produced from the same model as the aerial views and the coloured site plan.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For landscape architects", href: "/who-we-help/architects" },
    ],
    related: ["master-planning", "exterior-visualization", "architectural-animation-walkthroughs"],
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

export default aerialMasterplanVisualization;
