// src/app/services/_content/immersive-digital/3d-web-configurators.ts
//
// All copy for /services/3d-web-configurators. Images come from
// the Sanity serviceMedia document with the slug "3d-web-configurators".

import type { ServiceContent } from "../../_types";

const webConfigurators3d: ServiceContent = {
  slug: "3d-web-configurators",

  meta: {
    title: "3D Web Configurators | Onyx Renders LLC",
    description:
      "Browser-based 3D configurators that let buyers switch unit type, finish package, furniture and orientation live, with no new render required for any combination.",
  },

  hero: {
    eyebrow: "Immersive & Digital — Configurators",
    heading: ["Buyers choose, and", "the enquiry arrives", "already specified."],
    body: "Browser-based 3D configurators that let buyers switch unit type, finish package, furniture and orientation live, with no new render required for any combination.",
    stats: [
      { value: "4–6 wks", label: "Typical build" },
      { value: "Live", label: "Option switching" },
      { value: "Any device", label: "Browser based" },
      { value: "Tracked", label: "Interaction data" },
    ],
  },

  brief: {
    heading: ["Every combination you cannot show", "is a question your sales team", "has to answer twice."],
    lead: "Four unit types with three finish packages is twelve renders if you produce them as images. As a configurator, it is one build.",
    blocks: [
      "The second effect matters more. An enquiry that arrives from a configurator already contains what the buyer chose, so the first call starts at the specification rather than at the beginning.",
      { quote: "A configured enquiry is worth more than a contact form, because the buyer has already decided something." },
      "And because every interaction can be tracked, you find out which finishes people actually choose rather than which ones you assumed they would.",
    ],
  },

  receive: {
    heading: ["What a configurator delivers."],
    items: [
      {
        title: "Configurator build",
        body: "A browser tool covering every unit type and option you offer.",
      },
      {
        title: "Option libraries",
        body: "Finishes and packages structured so new ones can be added without a rebuild.",
      },
      {
        title: "Embed and hosting",
        body: "Delivered for your project website or sales portal, on your domain.",
      },
      {
        title: "Interaction tracking",
        body: "Analytics on what buyers select, which informs the next release.",
      },
      {
        title: "Enquiry capture",
        body: "Configurations carried into the enquiry, so your team sees the choice before the call.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Options and devices defined first; the build follows the matrix rather than discovering it.",
    ],
    steps: [
      {
        title: "Scope and platform",
        body: "What the experience has to do, where it runs and on which devices, agreed before any build.",
      },
      {
        title: "Scene build",
        body: "Production models converted and optimised for real time, with lighting rebuilt for the platform.",
      },
      {
        title: "Interaction build",
        body: "Navigation, options and interface built, then tested across the devices your audience will actually use.",
      },
      {
        title: "Launch and handover",
        body: "Hosted or embedded, with documentation so your team can run it without us.",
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
      { title: "Deliverable", body: "Browser-based 3D configurator." },
      { title: "Formats", body: "Web embed or hosted link." },
      { title: "Turnaround", body: "Four to six weeks depending on interactivity." },
      {
        title: "What we need",
        body: "Models or drawings, unit types, finish packages and brand guidelines.",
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

  // Written to match Exterior's section, adapted to configurators. Review.
  ready: {
    heading: ["You do not need every option fixed", "to start a configurator."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most configurators are scoped while the option list is still moving. The unit types and devices can be agreed now, and the option libraries are built so new finishes and packages can be added without a rebuild. Waiting until every package is final is how a configurator launches after the buyers have already asked.",
    ],
    points: [
      "Models or drawings and a list of unit types are enough to get a real price.",
      "A changing option list is normal. New packages can be added after launch.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Residential tower,", "sales suite configurator."],
    lead: "Buyers needed to compare unit types and finishes without printed material or a staff member present.",
    blocks: [
      "A browser configurator was built covering four unit types and three finish packages, embedded in the project site and used daily in the sales suite. Enquiries arrived carrying the buyer's selection.",
    ],
    stats: [
      { value: "4", label: "Unit types" },
      { value: "3", label: "Finish packages" },
      { value: "Web", label: "No install" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "3D Web Configurators across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the CRM answer.
    faqs: [
      {
        question: "Can we update options after launch?",
        answer:
          "Yes. Option libraries are structured so new finishes and packages can be added without a rebuild.",
      },
      {
        question: "Does it work on mobile?",
        answer:
          "Yes. It is browser based and runs on any device, and the interface is tested across the devices your audience will actually use.",
      },
      {
        question: "Can it connect to our CRM?",
        answer:
          "Configurations are carried into the enquiry, so your team sees the buyer's choice before the call. If that enquiry needs to land in a specific CRM, tell us which one and the proposal will confirm how it connects.",
      },
      {
        question: "Can we see what buyers pick?",
        answer:
          "Yes. Interaction tracking records what buyers select, so you find out which finishes people actually choose, which informs the next release.",
      },
    ],
    // No Who We Help page exists for brands; product modelling is the
    // closest match until one does.
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For brands", href: "/services/product-furniture-3d-modeling" },
      { label: "For construction", href: "/who-we-help/developers" },
    ],
    related: ["360-virtual-tours", "vr-experiences", "product-furniture-3d-modeling"],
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

export default webConfigurators3d;
