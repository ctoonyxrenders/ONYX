// src/app/services/_content/immersive-digital/360-virtual-tours.ts
//
// All copy for /services/360-virtual-tours. Images come from the
// Sanity serviceMedia document with the slug "360-virtual-tours".

import type { ServiceContent } from "../../_types";

const virtualTours360: ServiceContent = {
  slug: "360-virtual-tours",

  meta: {
    title: "360° Virtual Tours | Onyx Renders LLC",
    description:
      "Panoramic 360° tours that run in any browser, linking rooms, unit types and viewpoints so a buyer explores the project without an appointment or an app.",
  },

  hero: {
    eyebrow: "Immersive & Digital — 360° Tours",
    heading: ["A tour your", "buyer can open", "from anywhere."],
    body: "Panoramic 360° tours that run in any browser, linking rooms, unit types and viewpoints so a buyer explores the project without an appointment or an app.",
    stats: [
      { value: "2–4 wks", label: "Typical tour" },
      { value: "Browser", label: "No app needed" },
      { value: "Shareable", label: "By link" },
      { value: "Hotspots", label: "Spec on demand" },
    ],
  },

  brief: {
    heading: ["Distance is the quiet cost", "in international sales."],
    lead: "A buyer three time zones away cannot visit the sales suite, and will not commit to a unit they have only seen in four photographs.",
    blocks: [
      "A tour removes the appointment from the process. It opens in a browser, moves room to room, and answers the specification question at the moment it occurs rather than in a follow-up email two days later.",
      { quote: "The enquiry you lose is usually the one that needed an answer on a Sunday." },
      "Built so units and viewpoints can be added later without rebuilding, because releases change.",
    ],
  },

  receive: {
    heading: ["What a tour delivers."],
    items: [
      {
        title: "360° panoramas",
        body: "Rendered viewpoints covering every space that matters to a decision.",
      },
      {
        title: "Linked navigation",
        body: "Room-to-room movement with a clear plan key, so nobody gets lost.",
      },
      {
        title: "Information hotspots",
        body: "Finish, area and specification data placed where buyers actually ask for it.",
      },
      {
        title: "Multi-unit linking",
        body: "Several unit types inside one tour, so comparison happens in place.",
      },
      {
        title: "Embed and hosting",
        body: "Delivered to drop into your site or portal, hosted by you or by us.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Scope and viewpoints agreed first, because a tour with too many stops is worse than one with the right six.",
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
      { title: "Deliverable", body: "Hosted or embeddable 360° tour." },
      { title: "Formats", body: "Web link, embed code, panorama files." },
      { title: "Turnaround", body: "Two to four weeks." },
      {
        title: "What we need",
        body: "Models or drawings, finish schedule and the list of spaces.",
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

  // Written to match Exterior's section, adapted to tours. Review.
  ready: {
    heading: ["You do not need finished interiors", "to start a tour."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most tours are scoped while finishes are still being chosen. The viewpoints and plan key can be agreed now, and the tour is built so units and viewpoints can be added later without rebuilding. Waiting until every unit is final is how overseas buyers end up waiting too.",
    ],
    points: [
      "Models or drawings and a list of spaces are enough to get a real price.",
      "Undecided finishes are normal. The viewpoints can be agreed before they are.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Show apartment virtual tour."],
    lead: "A developer needed overseas buyers to view a unit without travelling to the sales suite.",
    blocks: [
      "A nine-viewpoint tour was built with specification hotspots and a plan key, embedded in the project site and shared by link directly with overseas enquiries.",
    ],
    stats: [
      { value: "3 wks", label: "Delivery" },
      { value: "9", label: "Viewpoints" },
      { value: "Web", label: "No install" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "360° Virtual Tours across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written from facts stated elsewhere on this page.
    // Review before launch, especially the usage answer.
    faqs: [
      {
        question: "Does the buyer need an app?",
        answer:
          "No. The tour runs in any browser and is shared by link, so a buyer opens it without an app or an appointment.",
      },
      {
        question: "Can we add units later?",
        answer:
          "Yes. Tours are built so units and viewpoints can be added later without rebuilding, because releases change.",
      },
      {
        question: "Can it live on our website?",
        answer:
          "Yes. It is delivered as embed code to drop into your site or portal, hosted by you or by us.",
      },
      {
        question: "Can we see who used it?",
        answer:
          "That depends on where the tour is hosted. Embedded on your own site, visits are counted by the analytics you already use. Tell us what you need to measure and the proposal will confirm what is possible.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
      { label: "For homeowners", href: "/who-we-help/homeowners" },
    ],
    related: ["vr-experiences", "3d-web-configurators", "interior-visualization"],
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

export default virtualTours360;
