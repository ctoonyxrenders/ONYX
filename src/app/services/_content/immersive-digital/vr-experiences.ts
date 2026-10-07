// src/app/services/_content/immersive-digital/vr-experiences.ts
//
// All copy for /services/vr-experiences. Images come from the
// Sanity serviceMedia document with the slug "vr-experiences".

import type { ServiceContent } from "../../_types";

const vrExperiences: ServiceContent = {
  slug: "vr-experiences",

  meta: {
    title: "VR Experiences | Onyx Renders LLC",
    description:
      "Headset-ready VR builds for sales suites, investor presentations and design review, where standing inside a space at full scale answers questions no image can.",
  },

  hero: {
    eyebrow: "Immersive & Digital — VR",
    heading: ["Projects your client", "can walk into."],
    body: "Headset-ready VR builds for sales suites, investor presentations and design review, where standing inside a space at full scale answers questions no image can.",
    stats: [
      { value: "4–6 wks", label: "Typical build" },
      { value: "Quest+", label: "Headset ready" },
      { value: "Live", label: "Option switching" },
      { value: "Installed", label: "And tested" },
    ],
  },

  brief: {
    heading: ["Scale is the one thing", "a screen cannot communicate."],
    lead: "A ceiling height, a corridor width, the distance from a kitchen island to a window: people judge these with their bodies, not their eyes, and no render settles the question.",
    blocks: [
      "VR does, which is why it closes a particular kind of hesitation that images cannot reach. It is not a replacement for stills; it is the thing you reach for when a buyer or a design team is stuck on something spatial.",
      { quote: "Nobody argues about a ceiling height after standing under it." },
      "We are honest about the trade-off: real-time quality is close to offline render but not identical, so most clients pair a VR build with a small set of hero stills.",
    ],
  },

  receive: {
    heading: ["What a VR", "engagement delivers."],
    items: [
      {
        title: "VR walkthrough",
        body: "Full-scale navigable space built and optimised for headset use.",
      },
      {
        title: "Option switching",
        body: "Finishes, furniture and lighting changed live during a session.",
      },
      {
        title: "Sales-suite setup",
        body: "Installed and tested on your hardware, with guidance for the staff running it.",
      },
      {
        title: "Design review mode",
        body: "Measurement and markup tools where the build is used internally rather than for sales.",
      },
      {
        title: "Handover documentation",
        body: "So your team can run and reset it without calling us.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Platform and hardware agreed first, because a build optimised for the wrong headset is a rebuild.",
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
      { title: "Deliverable", body: "VR build for headset." },
      { title: "Formats", body: "Executable or Quest package." },
      { title: "Turnaround", body: "Four to six weeks." },
      {
        title: "What we need",
        body: "Models or drawings, finish options and your target hardware.",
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

  // Written to match Exterior's section, adapted to VR builds. Review.
  ready: {
    heading: ["You do not need final finishes", "to start a VR build."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most VR builds are scoped while finish options are still open, and switching between them live is part of the point. Agree the platform and hardware now and the scene can be built while decisions land. Waiting until every finish is fixed is how buyers end up judging scale from a floor plan.",
    ],
    points: [
      "Models or drawings and your target hardware are enough to get a real price.",
      "Open finish options are normal. They can be switched live in the build.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Sales suite VR walkthrough."],
    lead: "A developer wanted buyers to stand inside a unit before the frame existed.",
    blocks: [
      "A VR build was produced with three finish packages switchable live, installed on the suite's hardware and tested with the sales team before opening.",
    ],
    stats: [
      { value: "5 wks", label: "Build" },
      { value: "3", label: "Finish sets" },
      { value: "1", label: "On-site install" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "VR Experiences across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch, especially the hardware answer.
    faqs: [
      {
        question: "What hardware do we need?",
        answer:
          "Builds are headset-ready for Quest and above, delivered as a Quest package or an executable. Your target hardware is agreed first, because a build optimised for the wrong headset is a rebuild, and it is installed and tested on your equipment.",
      },
      {
        question: "Can it match render quality?",
        answer:
          "Close, but not identical. Real-time quality is close to offline render, so most clients pair a VR build with a small set of hero stills.",
      },
      {
        question: "Can staff run it without us?",
        answer:
          "Yes. Sales-suite setups are installed and tested with guidance for the staff running them, and handover documentation lets your team run and reset the build without calling us.",
      },
      {
        question: "Is it worth it for a small scheme?",
        answer:
          "It depends on what is holding the decision back. VR is the thing to reach for when a buyer or design team is stuck on something spatial. If that is not the problem, stills or a 360° tour may serve a small scheme better, and we will say so before quoting.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
    ],
    related: ["360-virtual-tours", "3d-web-configurators", "architectural-animation-walkthroughs"],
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

export default vrExperiences;
