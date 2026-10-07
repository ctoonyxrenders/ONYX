// src/app/services/_content/visualization-cgi/interior-visualization.ts
//
// All copy for /services/interior-visualization. Images come
// from the Sanity serviceMedia document with the slug "interior-visualization".

import type { ServiceContent } from "../../_types";

const interiorVisualization: ServiceContent = {
  slug: "interior-visualization",

  meta: {
    title: "Interior Visualization | Onyx Renders LLC",
    description:
      "Materials, lighting and furniture shown exactly as they will be built, with real product data behind every specified finish, so a decision is made on an image rather than imagination.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Interior",
    heading: ["Interiors a client", "approves in one", "meeting."],
    body: "Materials, lighting and furniture shown exactly as they will be built, with real product data behind every specified finish, so a decision is made on an image rather than imagination.",
    stats: [
      { value: "48h", label: "First draft" },
      { value: "2–3", label: "Scheme options" },
      { value: "4K+", label: "Print resolution" },
      { value: "Included", label: "Revisions in phase" },
    ],
  },

  brief: {
    heading: ["Nobody rejects a room. They reject", "what they imagined instead of it."],
    lead: "An interior scheme fails approval far more often because it was unclear than because it was wrong. Mood boards leave room for two people to picture different rooms and both believe they agreed.",
    blocks: [
      "Rendering closes that gap, but only if the image is honest. A render that flatters a finish it does not represent buys approval now and loses it on site, which is why materials here are built from real product data rather than from whatever looks best.",
      { quote: "An interior render is only useful if the thing that gets built can match it." },
      "Where a client is undecided, we render the same camera twice. Two schemes side by side turn a difficult meeting into a short one.",
    ],
  },

  receive: {
    heading: ["What an interior", "set delivers."],
    items: [
      {
        title: "Key room views",
        body: "The spaces that carry the scheme, at the eye level a visitor will occupy rather than a camera height that flatters.",
      },
      {
        title: "Material option studies",
        body: "Two or three finish schemes from identical cameras, so the comparison is real.",
      },
      {
        title: "Detail and joinery views",
        body: "Close studies of joinery, lighting and finish junctions, where an interior is actually won or lost.",
      },
      {
        title: "Day and evening light",
        body: "The same room in daylight and artificial light, since interiors are used in both and photograph differently in each.",
      },
      {
        title: "Furniture and FF&E accuracy",
        body: "Specified products modelled from manufacturer data where it exists, built from your data where it does not.",
      },
      {
        title: "Walkthroughs on request",
        body: "Room-to-room sequences for clients who need to feel the flow rather than see a frame.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Cameras agreed first, materials second. It keeps the revision rounds short and the surprises small.",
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
      { title: "Deliverable", body: "Still images, 4K minimum." },
      { title: "Formats", body: "JPG and TIFF, layered PSD on request." },
      { title: "Turnaround", body: "Five to eight working days." },
      {
        title: "What we need",
        body: "Floor plans, elevations, the finish schedule and product references.",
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

  // Written to match Exterior's section, adapted to interior renders. Review.
  ready: {
    heading: ["You do not need final finishes", "to start the renders."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most interior sets begin while finishes are still being chosen. The cameras can be agreed now, and where a client is undecided the same view is rendered with each scheme. Waiting until every finish is fixed is how a room ends up approved from a mood board instead of an image.",
    ],
    points: [
      "Floor plans and a few product references are enough to get a real price.",
      "Undecided finishes are normal. We render the options from the same camera.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Penthouse redesign,", "client sign-off."],
    lead: "A designer needed a client to choose between two finish directions without ordering samples for both.",
    blocks: [
      "Nine interior views were rendered, with two complete material schemes produced from identical cameras, plus a walkthrough. The client chose in one meeting and the scheme was built without a finish change on site.",
    ],
    stats: [
      { value: "8 days", label: "Delivery" },
      { value: "2", label: "Schemes compared" },
      { value: "1", label: "Approval meeting" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Interior Visualization across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the first and last answers.
    faqs: [
      {
        question: "Can you work without CAD drawings?",
        answer:
          "Yes. Floor plans and elevations as PDFs or scans work, alongside the finish schedule and product references. CAD or Revit files help but are not required.",
      },
      {
        question: "Can you render specific products?",
        answer:
          "Yes. Specified products are modelled from manufacturer data where it exists, and built from your data where it does not, so the render matches what will actually be built.",
      },
      {
        question: "Can you show two finish options?",
        answer:
          "Yes. Two or three finish schemes are rendered from identical cameras, so the comparison is real and the decision can be made in one meeting.",
      },
      {
        question: "Can you visualize a project that was built but never photographed?",
        answer:
          "Yes. Send the drawings, finish schedule and product references, and the completed space can be rendered as built for your portfolio or marketing.",
      },
    ],
    audiences: [
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
    ],
    related: ["interior-design", "architectural-animation-walkthroughs", "360-virtual-tours"],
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

export default interiorVisualization;
