// src/app/services/_content/immersive-digital/architectural-animation-walkthroughs.ts
//
// All copy for /services/architectural-animation-walkthroughs. Images
// come from the Sanity serviceMedia document with the slug
// "architectural-animation-walkthroughs".

import type { ServiceContent } from "../../_types";

const architecturalAnimationWalkthroughs: ServiceContent = {
  slug: "architectural-animation-walkthroughs",

  meta: {
    title: "Architectural Animation & Walkthroughs | Onyx Renders LLC",
    description:
      "Walkthroughs, flyovers and launch films for sales suites, investor rooms and campaigns, with camera, pacing and sound planned around the decision the film has to win.",
  },

  hero: {
    eyebrow: "Immersive & Digital — Animation & Walkthroughs",
    heading: ["Films that carry a", "project further than an", "image can."],
    body: "Walkthroughs, flyovers and launch films for sales suites, investor rooms and campaigns, with camera, pacing and sound planned around the decision the film has to win.",
    stats: [
      { value: "60–90s", label: "Typical length" },
      { value: "4K", label: "Master delivery" },
      { value: "In-house", label: "Edit, grade, sound" },
      { value: "Previz", label: "Approved first" },
    ],
  },

  brief: {
    heading: ["A film is the only format where", "you control the order things", "are understood in."],
    lead: "With stills, a viewer looks where they like. With a film, the arrival comes before the interior, the context before the detail, and the strongest frame lands where you decided it should.",
    blocks: [
      "That is a storytelling decision before it is a technical one, which is why the shot list is agreed before anything is modelled and the camera moves are approved as a low-resolution animatic before render time is committed.",
      { quote: "Render time is the most expensive thing to spend on a sequence nobody approved." },
      "Sound, music and grade are finished here rather than handed to your agency, so the film arrives ready to use rather than ready to finish.",
    ],
  },

  receive: {
    heading: ["What a film", "engagement delivers."],
    items: [
      {
        title: "Launch films",
        body: "Sixty to ninety second films for sales suites, investor presentations and paid campaigns.",
      },
      {
        title: "Walkthroughs",
        body: "Continuous interior sequences that show how a building is actually moved through.",
      },
      {
        title: "Aerial flyovers",
        body: "Context sequences that explain a site faster than any plan.",
      },
      {
        title: "Social cut-downs",
        body: "Vertical and square edits cut from the same master, at no additional render cost.",
      },
      {
        title: "Sound and grade",
        body: "Licensed music, atmosphere and colour finished in-house.",
      },
      {
        title: "Still frames",
        body: "High-resolution stills pulled from the sequence, consistent with your image set.",
      },
    ],
  },

  process: {
    // The supplied copy has a single sentence here, used as the heading.
    heading: [
      "Storyboard, then previz, then render. The approval gates sit before the expensive stages, not after them.",
    ],
    // As supplied. These describe a real-time build, not a film; review.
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
      { title: "Deliverable", body: "4K film with cut-downs and stills." },
      { title: "Formats", body: "MP4 and MOV masters." },
      { title: "Turnaround", body: "Three to five weeks depending on length." },
      {
        title: "What we need",
        body: "Drawings or an existing model, plus brand and sound preferences.",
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

  // Written to match Exterior's section, adapted to film work. Review.
  ready: {
    heading: ["You do not need a final design", "to start planning a film."],
    lead: "The most common reason an enquiry never gets sent is the quiet belief that the project is not far enough along yet. It almost always is.",
    blocks: [
      "Most films begin while the design is still settling. The shot list and storyboard can be agreed against what you have now, and the previz approved before render time is committed, so later changes cost little. Waiting until everything is fixed is how a launch film arrives after the launch.",
    ],
    points: [
      "Drawings or an existing model are enough to get a real price.",
      "Unsettled details are normal. The storyboard can be agreed before they are.",
      "If the scope is wrong for what you need, we will say so before quoting.",
      "The first conversation costs nothing and does not commit you to anything.",
    ],
    actions: [
      { label: "Request a Proposal", href: "/studio/#scheduleCall" },
      { label: "Book a Call", href: "/studio/#scheduleCall" },
    ],
  },

  proof: {
    heading: ["Villa community launch film."],
    lead: "An off-plan scheme needed carrying in an investor presentation and a sales suite at once.",
    blocks: [
      "A sixty-second film was storyboarded around the buyer journey, approved at previz, then rendered, graded and scored. Social cut-downs and six stills came from the same master.",
    ],
    stats: [
      { value: "60s", label: "Film" },
      { value: "4K", label: "Master" },
      { value: "6", label: "Stills from sequence" },
    ],
    link: { label: "Read the full case study", href: "/case-studies" },
  },

  range: {
    heading: "Architectural Animation & Walkthroughs across project types",
    link: { label: "Open the gallery", href: "/gallery" },
  },

  questions: {
    heading: ["The things clients ask", "before sending anything."],
    // DRAFT answers, written only from facts stated elsewhere on this page.
    // Review before launch.
    faqs: [
      {
        question: "How long should a launch film be?",
        answer:
          "Most launch films run sixty to ninety seconds, for sales suites, investor presentations and paid campaigns. Vertical and square cut-downs for social come from the same master at no additional render cost.",
      },
      {
        question: "Do you handle sound and music?",
        answer:
          "Yes. Licensed music, atmosphere and colour grade are finished in-house, so the film arrives ready to use rather than ready to finish.",
      },
      {
        question: "Can the film match our still images?",
        answer:
          "Yes. High-resolution stills are pulled from the sequence itself, consistent with your image set, so the film and the stills come from the same master.",
      },
      {
        question: "What if the design changes mid-production?",
        answer:
          "The shot list is agreed before anything is modelled and the camera moves are approved at previz, before render time is committed, which is where changes are cheapest. Revisions are unlimited within the agreed delivery phase.",
      },
    ],
    audiences: [
      { label: "For developers", href: "/who-we-help/developers" },
      { label: "For architects", href: "/who-we-help/architects" },
      { label: "For interior designers", href: "/who-we-help/interior-designers" },
    ],
    related: ["exterior-visualization", "360-virtual-tours", "vr-experiences"],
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

export default architecturalAnimationWalkthroughs;
