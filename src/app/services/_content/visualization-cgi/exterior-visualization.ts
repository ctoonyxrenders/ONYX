// src/app/services/_content/visualization-cgi/exterior-visualization.ts
//
// All copy for /services/exterior-visualization. Images come
// from the Sanity serviceMedia document (see MEDIA_SLUGS in _content/index.ts).

import type { ServiceContent } from "../../_types";

const exteriorVisualization: ServiceContent = {
  slug: "exterior-visualization",

  meta: {
    title: "Exterior Visualization | Onyx Renders LLC",
    description:
      "Facades, landscape and light studied together, modelled from your drawing set by architects. Not traced from a reference, and not guessed at.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Exterior",
    heading: ["The building, judged", "the way it will actually", "be seen."],
    body: "Facades, landscape and light studied together, modelled from your drawing set by architects. Not traced from a reference, and not guessed at.",
    // TEMPORARY figures from the design; to be confirmed.
    stats: [
      { value: "48h", label: "First draft" },
      { value: "12,000+", label: "Renders delivered" },
      { value: "30+", label: "Countries" },
      { value: "Included", label: "Revisions in phase" },
    ],
  },

  brief: {
    heading: ["An exterior view has", "one job, and it is", "rarely decoration."],
    lead: "It has to sell a unit, clear a committee or settle an argument between a client and a contractor. Which of those it is changes the camera, the light and the time of day before any modelling begins.",
    blocks: [
      "So we ask first. A view planned for a billboard is composed differently from one prepared for a planning submission, and a scheme being sold off-plan needs warmth that a committee submission does not. Studios that skip this question produce handsome images that fail quietly.",
      { quote: "The limitation is almost never the render. It is that nobody agreed what the image had to achieve." },
      "We also read the drawing set as a builder would, because we were trained to. Where elevations conflict, where a junction cannot be built as drawn, where a material will not behave the way it is specified, that is flagged before modelling rather than discovered at draft.",
    ],
  },

  receive: {
    heading: ["Six things, and the reason", "each one exists."],
    items: [
      {
        title: "Day, dusk and night",
        body: "The same camera in three lighting conditions. Brochures want warmth, planning wants daylight, social performs at dusk. One model, three deliverables.",
      },
      {
        title: "Context and streetscape",
        body: "Neighbouring buildings, roads, planting and skyline modelled from survey and site photography, so the building is judged in its real setting.",
      },
      {
        title: "Landscape and entourage",
        body: "Planting chosen by species and maturity. People and vehicles chosen to match who will actually use the building, which is what makes a scene read as real.",
      },
      {
        title: "Material option studies",
        body: "Two or three facade options from one camera, so a decision is made side by side instead of imagined.",
      },
      {
        title: "Every format from one master",
        body: "Print, portal, billboard and social crops cut from the same file, so nothing is re-rendered to change a ratio.",
      },
      {
        title: "Layered masters on request",
        body: "So your team can change signage, branding or text later without returning to us.",
      },
    ],
  },

  process: {
    heading: ["Most revisions die at the", "clay stage, before they", "cost anything."],
    lead: "Cameras and geometry are approved while changes are still free. By the time light and material arrive, the expensive decisions are already settled.",
    steps: [
      {
        title: "Brief and drawings",
        body: "Your CAD, Revit, PDFs and references reviewed, ambiguities flagged, and scope confirmed before a single view is priced.",
      },
      {
        title: "Clay and cameras",
        body: "Building and context modelled, angles issued as clay views. This is the approval that protects your schedule.",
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
    text: "Drawings ready? Send them and we will tell you exactly what the views should be.",
    note: "No commitment. A scoped proposal with price and timeline within 24 hours.",
    action: { label: "Request a Proposal", href: "/studio/#scheduleCall" },
  },

  terms: {
    heading: ["Agreed before", "we start, and not", "renegotiated halfway."],
    items: [
      { title: "Deliverable", body: "Still images, 4K minimum, higher on request." },
      { title: "Formats", body: "JPG and TIFF as standard. Layered PSD masters on request." },
      {
        title: "Turnaround",
        body: "Five to seven working days. First draft within 48 hours so you can direct the work early.",
      },
      { title: "Revisions", body: "Unlimited within the agreed delivery phase." },
      {
        title: "What we need",
        body: "CAD, Revit, SketchUp, Rhino or PDF drawings, plus material references. Sketches are enough to begin.",
      },
      {
        title: "Confidentiality",
        body: "NDA on request. White-label delivery available, so the work can carry your practice's name.",
      },
    ],
  },

  ready: {
    heading: ["You do not need a finished design", "to start this conversation."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Roughly half the work that comes to us begins while the design is still moving. We model to the latest information, tell you plainly what is missing, and update as decisions land. The alternative — waiting until everything is resolved — is how launch dates get missed.",
    ],
    points: [
      "A sketch, a PDF or a marked-up plan is enough to get a real price.",
      "Unresolved materials are normal. We will give you options rather than wait.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Luxury villa community,", "off-plan launch."],
    lead: "A developer needed to open sales before construction started, with nothing on site to show buyers.",
    blocks: [
      "We planned the views around the sales journey rather than the architecture: arrival, the lifestyle the scheme was promising, and the view from each villa type. Twelve exteriors in three lighting conditions, delivered with a sixty-second film, inside three weeks.",
    ],
    stats: [
      { value: "3 weeks", label: "Brief to delivery" },
      { value: "12", label: "Exterior views" },
      { value: "Phase 1", label: "Sold pre-groundbreaking" },
    ],
    // The case studies section is built after the services.
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Exterior work across project types",
    link: { label: "Open the exterior gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page and
    // the previous Exterior page. Review before launch.
    faqs: [
      {
        question: "How long does an exterior project take?",
        answer:
          "Five to seven working days for a typical set, with a first draft within 48 hours so you can direct the work early.",
      },
      {
        question: "Can you work from an incomplete design?",
        answer:
          "Yes. Sketches are enough to begin. Ambiguities are flagged and the scope is confirmed before a single view is priced.",
      },
      {
        question: "Can you use our existing 3D model?",
        answer:
          "Yes. If you supply a usable model we work from it directly, which reduces both the timeline and the cost.",
      },
      {
        question: "What does it cost?",
        answer:
          "It depends on the number of views, formats and lighting conditions. Send your drawings and you will have a scoped proposal with price and timeline within 24 hours.",
      },
      {
        question: "What happens on phase two?",
        answer:
          "The model from phase one is archived on delivery, so later phases reuse it and cost a fraction of the first.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: [
      "architectural-animation-walkthroughs",
      "aerial-masterplan-visualization",
      "interior-visualization",
    ],
  },

  closingCta: {
    heading: ["Send the drawings.", "We will tell you what", "the views should be."],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
    note: "4 quick questions. Scoped proposal with price and timeline within 24 hours.",
  },
};

export default exteriorVisualization;
