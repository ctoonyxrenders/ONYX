// src/app/services/_content/modeling-bim/product-furniture-3d-modeling.ts
//
// All copy for /services/product-furniture-3d-modeling. Images 
// come from the Sanity serviceMedia document with the slug
// "product-furniture-3d-modeling".

import type { ServiceContent } from "../../_types";

const productFurniture3dModeling: ServiceContent = {
  slug: "product-furniture-3d-modeling",

  meta: {
    title: "Product & Furniture 3D Modeling | Onyx Renders LLC",
    description:
      "Detailed 3D models of furniture and products, built for rendering, configurators, AR or design review, with correct dimensions and clean topology.",
  },

  hero: {
    eyebrow: "3D Modeling & BIM — Product & Furniture",
    heading: ["Product models", "accurate enough to", "review from."],
    body: "Detailed 3D models of furniture and products, built for rendering, configurators, AR or design review, with correct dimensions and clean topology.",
    stats: [
      { value: "3–7 days", label: "Per product" },
      { value: "High & low", label: "Poly versions" },
      { value: "GLB", label: "Web ready" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["One model, or four different", "models that disagree."],
    lead: "A product usually ends up rendered for a catalogue, loaded into a configurator, placed in AR and dropped into an interior scheme. Commissioned separately, those four versions drift apart.",
    blocks: [
      "Built once and optimised four ways, they stay identical. The dimensions match, the materials match, and a change made to the range updates everywhere instead of in three places out of four.",
      { quote: "A range shown at four slightly different sizes is a range nobody trusts." },
      "We are also clear about the boundary: these are visualization and review models, not manufacturing CAD. That is a different discipline and we will say so rather than overreach.",
    ],
  },

  receive: {
    heading: ["What a modelling", "engagement delivers."],
    items: [
      {
        title: "Product models",
        body: "Built to your drawings or physical samples at correct dimensions.",
      },
      {
        title: "Variant sets",
        body: "Sizes, finishes and configurations prepared as model variants rather than separate builds.",
      },
      {
        title: "Optimised versions",
        body: "Low-poly builds for web, AR and real-time use, from the same geometry.",
      },
      {
        title: "UVs and materials",
        body: "Unwrapped and textured so the model renders correctly in any pipeline.",
      },
      {
        title: "Delivery in your formats",
        body: "The formats your render, web and AR tools actually need.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Measured first, modelled once, optimised for each destination afterwards.",
    ],
    // As supplied; shared with BIM Modeling. Step 03 mentions clash
    // detection, which does not apply to product models. Review.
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
      { title: "Deliverable", body: "3D models in high and low poly." },
      { title: "Formats", body: "FBX, OBJ, GLB, MAX, 3DM." },
      { title: "Turnaround", body: "Three to seven working days per product." },
      {
        title: "What we need",
        body: "Product drawings, dimensions, material data or a physical sample.",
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

  // Written to match Exterior's section, adapted to product modelling. Review.
  ready: {
    heading: ["You do not need finished drawings", "to start a product model."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most product models start from a sample, a sketch or a spec sheet rather than complete drawings. We measure what you have, model it once at correct dimensions, and prepare variants as the range develops. Waiting for the full range to be fixed is how four channels end up with four different versions.",
    ],
    points: [
      "Product drawings, dimensions or a physical sample are enough to get a real price.",
      "A range still in development is normal. Variants can be added to the same model later.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Seating range, model library."],
    lead: "A brand needed one model set to serve catalogue renders, a web configurator and AR.",
    blocks: [
      "Nine products were modelled in high and low poly with full variant sets. All three channels were built from the same library, and a mid-season finish addition updated everywhere at once.",
    ],
    stats: [
      { value: "3 wks", label: "Delivery" },
      { value: "9", label: "Products" },
      { value: "3", label: "Channels served" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Product & Furniture 3D Modeling across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "Can you model from a physical sample?",
        answer:
          "Yes. Product drawings, dimensions, material data or a physical sample all work as a starting point. The product is measured first and modelled once at correct dimensions.",
      },
      {
        question: "Will the model work in a web configurator?",
        answer:
          "Yes. Low-poly versions for web, AR and real-time use are built from the same geometry and delivered in web-ready formats such as GLB.",
      },
      {
        question: "Do you provide manufacturing-grade files?",
        answer:
          "No. These are visualization and review models, not manufacturing CAD. That is a different discipline, and we will say so rather than overreach.",
      },
      {
        question: "Can variants be added later?",
        answer:
          "Yes. Sizes, finishes and configurations are prepared as model variants rather than separate builds, so a new finish can be added and updated everywhere at once.",
      },
    ],
    // No Who We Help pages exist for brands or retailers; product
    // visualization is the closest match until they do.
    audiences: [
      { label: "For brands", href: "/services/product-furniture-visualization" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For retailers", href: "/services/product-furniture-visualization" },
    ],
    related: ["product-furniture-visualization", "3d-web-configurators", "architectural-3d-modeling"],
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

export default productFurniture3dModeling;
