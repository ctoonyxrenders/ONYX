// src/app/services/_content/visualization-cgi/real-estate-visualization.ts
//
// All copy for /services/real-estate-visualization. Images come
// from the Sanity serviceMedia document with the slug
// "real-estate-visualization".

import type { ServiceContent } from "../../_types";

const realEstateVisualization: ServiceContent = {
  slug: "real-estate-visualization",

  meta: {
    title: "Real Estate Visualization | Onyx Renders LLC",
    description:
      "A complete visual package for an off-plan launch: hero views, lifestyle interiors, amenity spaces and plans, formatted for brochure, portal, billboard and social from a single master set.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Real Estate",
    heading: ["Launch assets built for", "the way units are", "actually sold."],
    body: "A complete visual package for an off-plan launch: hero views, lifestyle interiors, amenity spaces and plans, formatted for brochure, portal, billboard and social from a single master set.",
    stats: [
      { value: "3–4 wks", label: "Full launch package" },
      { value: "All formats", label: "One master set" },
      { value: "Reusable", label: "Across phases" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A launch is a deadline with a", "marketing budget attached."],
    lead: "Brochure print dates, portal listings and campaign starts are fixed long before the images exist. Visuals that arrive late do not delay a launch; they reduce it.",
    blocks: [
      "So the work is planned backwards from your launch date, with the image list, formats and milestones agreed at the start. Every channel is cut from the same masters, which means a last-minute format request costs minutes rather than a re-render.",
      { quote: "Every month a launch slips is a month of finance cost with nothing coming back." },
      "Models are built to be reused. Phase two of a development should never cost what phase one did, and with us it does not.",
    ],
  },

  receive: {
    heading: ["What a launch", "package contains."],
    items: [
      {
        title: "Hero and lifestyle imagery",
        body: "The images that carry a brochure cover and a portal listing, planned around the buyer rather than the building.",
      },
      {
        title: "Amenity and lobby views",
        body: "The spaces buyers actually compare between competing developments.",
      },
      {
        title: "Unit-type imagery",
        body: "Each type rendered once and reused across the release and the price list.",
      },
      {
        title: "Marketing floor plans",
        body: "Furnished, readable plans that sit alongside the imagery in the same visual language.",
      },
      {
        title: "The full format set",
        body: "Print, portal, billboard and social crops cut from the same masters.",
      },
      {
        title: "Phase-ready assets",
        body: "Models, materials and entourage archived so later phases start from something.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Scheduled backwards from the launch date, with the image list fixed early so nothing is discovered in the final week.",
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
      { title: "Deliverable", body: "Image package in every launch format." },
      { title: "Formats", body: "JPG, TIFF, PDF." },
      { title: "Turnaround", body: "Three to four weeks for a full package." },
      {
        title: "What we need",
        body: "Drawings, unit mix, finish schedule and brand guidelines.",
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

  // Written to match Exterior's section, adapted to launch packages. Review.
  ready: {
    heading: ["You do not need final drawings", "to plan a launch."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most launch packages are scheduled while the design is still being finalised. The image list, formats and milestones can be fixed now, working backwards from your launch date, and the models built as the drawings settle. Waiting for final drawings is how visuals end up arriving after the campaign has started.",
    ],
    points: [
      "Drawings and a unit mix are enough to get a real price.",
      "Unfinalised finishes are normal. The image list can be agreed before they are.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Residential tower launch."],
    lead: "A developer needed a full set across every sales channel, with a fixed campaign start date.",
    blocks: [
      "Eighteen images were produced and cut into print, portal and social formats from the same masters. The campaign launched on its planned date, and phase two reused the model set at a fraction of the original cost.",
    ],
    stats: [
      { value: "4 wks", label: "Delivery" },
      { value: "18", label: "Images" },
      { value: "4", label: "Channels" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Real Estate Visualization across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "Can you match our brand guidelines?",
        answer:
          "Yes. Send them with the drawings, unit mix and finish schedule, and the package is produced to them across every format.",
      },
      {
        question: "Do you provide social formats?",
        answer:
          "Yes. Print, portal, billboard and social crops are all cut from the same masters, so a late format request costs minutes rather than a re-render.",
      },
      {
        question: "How does phase two work?",
        answer:
          "Models, materials and entourage are archived after phase one, so later phases start from something rather than nothing and cost a fraction of the first.",
      },
      {
        question: "Can you work to a fixed launch date?",
        answer:
          "Yes. The work is planned backwards from your launch date, with the image list, formats and milestones agreed at the start. On a recent residential tower, the campaign launched on its planned date.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For construction", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
    ],
    related: [
      "exterior-visualization",
      "3d-marketing-floor-plans",
      "architectural-animation-walkthroughs",
    ],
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

export default realEstateVisualization;
