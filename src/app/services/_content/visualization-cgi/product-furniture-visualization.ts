// src/app/services/_content/visualization-cgi/product-furniture-visualization.ts
//
// All copy for /services/product-furniture-visualization. Images 
// come from the Sanity serviceMedia document with the slug
// "product-furniture-visualization".

import type { ServiceContent } from "../../_types";

const productFurnitureVisualization: ServiceContent = {
  slug: "product-furniture-visualization",

  meta: {
    title: "Product & Furniture Visualization | Onyx Renders LLC",
    description:
      "Studio-quality product and furniture images on white and in styled rooms, with every finish and variant rendered from a single model set.",
  },

  hero: {
    eyebrow: "Visualization & CGI — Product & Furniture",
    heading: ["Catalogue imagery", "without a photoshoot."],
    body: "Studio-quality product and furniture images on white and in styled rooms, with every finish and variant rendered from a single model set.",
    stats: [
      { value: "2–3 wks", label: "Per collection" },
      { value: "Per variant", label: "No reshoot" },
      { value: "PNG", label: "Transparent masters" },
      { value: "24h", label: "Quote turnaround" },
    ],
  },

  brief: {
    heading: ["A photoshoot prices", "every variant twice."],
    lead: "Once to build the piece, once to shoot it. Add a fabric, a finish or a size and the whole cost repeats, which is why most catalogues show fewer options than the range contains.",
    blocks: [
      "Rendering breaks that link. The model is built once; each new variant is a material change rather than a production. The practical effect is that your catalogue can show the full range, and your website can show it on day one rather than at the next shoot.",
      { quote: "The expensive part of a product shoot is not the camera. It is doing it again." },
      "Material accuracy is where this either works or falls apart. Fabric, timber and brushed metal behave differently under light and are set up individually from your samples, not from a library.",
    ],
  },

  receive: {
    heading: ["What a product", "set delivers."],
    items: [
      {
        title: "White-background shots",
        body: "Clean catalogue and e-commerce imagery at consistent angles across the range.",
      },
      {
        title: "Styled room scenes",
        body: "Products shown in context, which is what actually sells a piece online.",
      },
      {
        title: "Full variant sets",
        body: "Every finish, fabric and size rendered from the same model.",
      },
      {
        title: "Detail studies",
        body: "Close shots of material, stitching, joinery and hardware.",
      },
      {
        title: "Transparent masters",
        body: "PNG files your team can place on any background without returning to us.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "One accurate model, then as many variants as the range needs. The second image always costs less than the first.",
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
      { title: "Deliverable", body: "Product images in catalogue and e-commerce formats." },
      { title: "Formats", body: "JPG, TIFF, PNG with transparency." },
      { title: "Turnaround", body: "Two to three weeks per collection." },
      {
        title: "What we need",
        body: "Product drawings or samples, with material and finish data.",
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

  // Written to match Exterior's section, adapted to product imagery. Review.
  ready: {
    heading: ["You do not need finished prototypes", "to start a catalogue."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most collections can be rendered before the prototypes exist, from drawings and material samples. The model is built once and each variant added as a material change, so the range can grow without a shoot ever being booked. Waiting for finished samples is how a catalogue misses the trade date.",
    ],
    points: [
      "Product drawings or samples with material data are enough to get a real price.",
      "Finishes still being chosen are normal. Each new variant is a material change, not a reshoot.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Furniture collection,", "catalogue launch."],
    lead: "A brand needed a new collection photographed before a trade date, with no prototypes finished in time.",
    blocks: [
      "Nine products were modelled from drawings and samples, then rendered as twenty-four catalogue images and six styled room scenes. The catalogue launched ahead of schedule, before the prototypes existed.",
    ],
    stats: [
      { value: "3 wks", label: "Delivery" },
      { value: "30", label: "Images" },
      { value: "0", label: "Photoshoots" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Product & Furniture Visualization across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially matching existing photography.
    faqs: [
      {
        question: "How accurate are the materials?",
        answer:
          "Fabric, timber and brushed metal behave differently under light, so each material is set up individually from your samples rather than from a library.",
      },
      {
        question: "Can we add variants later?",
        answer:
          "Yes. The model is built once, and each new finish, fabric or size is a material change rather than a production.",
      },
      {
        question: "Can you match our existing photography?",
        answer:
          "Send examples of your existing photography with the brief. Angles, lighting and backgrounds are set up to sit alongside it, and the proposal will confirm the approach.",
      },
      {
        question: "Can the models be reused for web or AR?",
        answer:
          "Yes. The same models can be prepared for web, AR and configurators through our Product & Furniture 3D Modeling service, which builds low-poly versions from the same geometry.",
      },
    ],
    // No Who We Help pages exist for brands or retailers; product
    // modelling is the closest match until they do.
    audiences: [
      { label: "For brands", href: "/services/product-furniture-3d-modeling" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For retailers", href: "/services/product-furniture-3d-modeling" },
    ],
    related: ["product-furniture-3d-modeling", "interior-visualization", "3d-web-configurators"],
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

export default productFurnitureVisualization;
