// src/app/case-studies/_placeholders.ts
//
// TEMPORARY sample case studies, taken from the design, so the layout can be
// reviewed before any real case study exists in Sanity. They are used ONLY
// while Sanity has no published "Case Study" document; the moment the first
// real one is published they stop showing everywhere, with no code change.
//
// Delete this file (and the two `?? placeholders` fallbacks in
// case-studies/page.tsx and case-studies/[slug]/page.tsx) once real content
// is live.
//
// Only the villa study has the full story from the design; the others reuse
// it below their own header, purely to fill the layout.

import type { CaseStudy, CaseStudyBlock, CaseStudyCard, CaseStudyImage } from "@/lib/sanity";
import { serviceLabel } from "./_lib";

const img = (file: string, width: number, height: number, alt: string): CaseStudyImage => ({
  url: `/placeholders/${file}`,
  width,
  height,
  alt,
});

const WIDE = (file: string, alt: string) => img(file, 1920, 1080, alt);
const SQUARE = (file: string, alt: string) => img(file, 1200, 900, alt);

/** The full story from the design, used by every sample. */
const STORY: CaseStudyBlock[] = [
  {
    type: "textSection",
    key: "situation",
    label: "The situation",
    heading: "Sales had to open before there was anything to show.",
    lead: "The developer was carrying finance on a site where construction had not started, and the release date was fixed against a marketing spend that had already been committed.",
    paragraphs: [
      "Competing schemes in the same area were selling from completed show homes. Against that, a site plan and four photographs of earth were not going to hold a buyer's attention, let alone a deposit.",
      "The brief that arrived asked for twelve exterior views of the best elevations. That is the brief most studios would have delivered.",
    ],
    listStyle: "numbered",
    items: [],
    stats: [],
  },
  {
    type: "imageRow",
    key: "planning",
    images: [WIDE("slider-02.svg", "Early planning diagram")],
    width: "wide",
    captionTitle: "Early planning.",
    captionText: "Before any modelling, the twelve views were mapped against the sequence a buyer moves through, not against the elevations.",
  },
  {
    type: "textSection",
    key: "decision",
    label: "The decision",
    heading: "We planned the views around the sale, not around the architecture.",
    lead: "Instead of twelve elevations, we mapped the journey: arrival, the setting, the villa type under consideration, and the view a buyer would wake up to.",
    paragraphs: [
      "That changed almost every camera. The strongest architectural angle was not the strongest selling angle in nine cases out of twelve, and two views the architect had treated as secondary became the two that ran on every billboard.",
      "It also set the lighting before modelling rather than after. Daylight for the planning record, dusk for the brochure cover and paid social, and one night view whose only job was to make the scheme feel occupied rather than constructed.",
    ],
    listStyle: "numbered",
    items: [],
    stats: [],
  },
  {
    type: "imageRow",
    key: "lighting",
    images: [SQUARE("step-03.svg", "Evening street view"), SQUARE("step-04.svg", "Show villa interior")],
    width: "wide",
    captionTitle: "Evening street and show villa interior.",
    captionText: "Two of the three lighting conditions, produced from one model set rather than three commissions.",
  },
  {
    type: "textSection",
    key: "how",
    label: "How it ran",
    heading: "Three weeks, with the expensive decisions made in the first five days.",
    lead: "Cameras and geometry were approved as untextured clay while changes still cost nothing. By the time render time was committed, nothing structural was still open.",
    paragraphs: [],
    listStyle: "numbered",
    items: [
      { title: "Days 1–2 · Drawing review.", text: "Three elevation conflicts raised and resolved with the architect before modelling began." },
      { title: "Days 3–5 · Clay and cameras.", text: "All twelve angles issued untextured. Four cameras moved, two added, no render time spent." },
      { title: "Week 2 · Material and light.", text: "Two facade options tested from one camera and chosen in a single call." },
      { title: "Week 3 · Delivery.", text: "Twelve views in every launch format, with the film cut from the same model set." },
    ],
    stats: [],
  },
  {
    type: "imageRow",
    key: "clay",
    images: [SQUARE("step-02.svg", "Clay model, day four")],
    width: "column",
    captionTitle: "Clay stage, day four.",
    captionText: "Composition and context approved before a single material was applied. Four of the twelve cameras changed here, at no cost.",
  },
  {
    type: "textSection",
    key: "delivered",
    label: "What was delivered",
    heading: "One model set, every channel the launch needed.",
    lead: null,
    paragraphs: [],
    listStyle: "arrow",
    items: [
      { title: "12 exterior views", text: "in day, dusk and night, cut into print, portal, billboard and social ratios from the same masters." },
      { title: "60-second launch film", text: "storyboarded around the same buyer journey, with social cut-downs and six stills pulled from the sequence." },
      { title: "6 marketing floor plans,", text: "furnished 2D and 3D, for every villa type." },
      { title: "Archived model set,", text: "which is why phase two cost a fraction of phase one." },
    ],
    stats: [
      { value: "3 weeks", label: "Brief to full delivery" },
      { value: "12", label: "Views, three lighting conditions each" },
      { value: "Phase one", label: "Sold before groundbreaking" },
    ],
  },
  {
    type: "imageRow",
    key: "audiences",
    images: [
      SQUARE("grid-08.svg", "Site context"),
      SQUARE("grid-06.svg", "Community amenity"),
      SQUARE("step-01.svg", "Villa type B"),
    ],
    width: "wide",
    captionTitle: "Site context, community amenity, villa type B.",
    captionText: "Three audiences — portal, brochure and sales suite — served from the same geometry.",
  },
  {
    type: "quote",
    key: "quote",
    text: "We opened sales on the date we had committed to, with nothing on site. The images were the only thing standing between us and a delayed launch.",
    attribution: "Development director · Name available on request",
  },
];

interface Sample {
  card: Omit<CaseStudyCard, "services"> & { services: string[] };
  stage: string;
  intro: string;
  facts: { label: string; value: string }[];
  closingHeading: string;
  audience: string;
}

const SAMPLES: Sample[] = [
  {
    card: {
      title: "How a villa community opened sales with nothing built on site",
      slug: "villa-community-off-plan-launch",
      result: "Phase one sold before groundbreaking",
      summary: "Twelve exteriors, a launch film and marketing plans from one model set, delivered against a launch date that could not move.",
      sector: "Residential",
      highlights: "48 units · Private developer · 3 weeks",
      cover: WIDE("slider-01.svg", "Villa community, arrival view at dusk"),
      services: ["exterior-visualization", "architectural-animation-walkthroughs", "3d-marketing-floor-plans"],
    },
    stage: "Off-plan launch",
    intro: "Forty-eight villas on a hillside, a launch date that could not move, and earth where the show home should have been. The images were the only thing standing between the developer and a delayed release.",
    facts: [
      { label: "Client", value: "Private developer" },
      { label: "Project", value: "48 villas, hillside site" },
      { label: "Stage", value: "Off-plan launch" },
      { label: "Duration", value: "3 weeks" },
      { label: "Services", value: "Three, one studio" },
    ],
    closingHeading: "Launching something with nothing on site yet?",
    audience: "developers",
  },
  {
    card: {
      title: "How a mixed-use tower cleared committee without a resubmission",
      slug: "mixed-use-tower-planning-approval",
      result: "Approved on first submission",
      summary: "A coordinated model, a permit package assembled against the authority's own checklist, and daylight views for the review.",
      sector: "Commercial",
      highlights: "30 storeys · Architect · 10 days",
      cover: SQUARE("grid-04.svg", "Mixed-use tower in its street"),
      services: ["bim-modeling", "permit-drawing-sets", "exterior-visualization"],
    },
    stage: "Planning approval",
    intro: "A thirty-storey tower within a historic street, and a committee that needed to see how it sat before it would approve it.",
    facts: [
      { label: "Client", value: "Architecture practice" },
      { label: "Project", value: "30-storey mixed-use tower" },
      { label: "Stage", value: "Planning" },
      { label: "Duration", value: "10 days" },
      { label: "Services", value: "Three, one studio" },
    ],
    closingHeading: "Submission date in the diary?",
    audience: "architects",
  },
  {
    card: {
      title: "How a 40-hectare masterplan was explained in one meeting",
      slug: "masterplan-investor-round",
      result: "Funded at the first investor round",
      summary: "Six aerial views and a ninety-second flyover from a single reusable site model, phased for a staged release.",
      sector: "Masterplan",
      highlights: "40 hectares · Developer · 4 weeks",
      cover: SQUARE("grid-08.svg", "Masterplan aerial view"),
      services: ["master-planning", "aerial-masterplan-visualization", "architectural-animation-walkthroughs"],
    },
    stage: "Investor round",
    intro: "A large mixed-use plan that had to be understood by investors in a single meeting, without a single drawing on the table.",
    facts: [
      { label: "Client", value: "Developer" },
      { label: "Project", value: "40-hectare mixed-use plan" },
      { label: "Stage", value: "Investor round" },
      { label: "Duration", value: "4 weeks" },
      { label: "Services", value: "Three, one studio" },
    ],
    closingHeading: "Explaining a site that does not exist yet?",
    audience: "developers",
  },
  {
    card: {
      title: "How two finish schemes were decided without ordering a sample",
      slug: "penthouse-finish-schemes",
      result: "Signed off in one meeting",
      summary: "Nine interior views with two complete material schemes rendered from identical cameras, plus a walkthrough.",
      sector: "Interior",
      highlights: "Penthouse · Interior designer · 8 days",
      cover: SQUARE("step-04.svg", "Penthouse living room"),
      services: ["interior-design", "interior-visualization", "360-virtual-tours"],
    },
    stage: "Client sign-off",
    intro: "A client torn between two finish directions, and a designer who did not want to order samples for both.",
    facts: [
      { label: "Client", value: "Interior designer" },
      { label: "Project", value: "Penthouse redesign" },
      { label: "Stage", value: "Client sign-off" },
      { label: "Duration", value: "8 days" },
      { label: "Services", value: "Three, one studio" },
    ],
    closingHeading: "Scheme ready for approval?",
    audience: "interior-designers",
  },
  {
    card: {
      title: "How three disciplines were coordinated before anyone priced the job",
      slug: "tower-coordination-package",
      result: "Zero open clashes at tender",
      summary: "A weekly clash cycle with grouped, prioritised issue reports, closed out before the package went out.",
      sector: "Commercial",
      highlights: "Mixed-use tower · Contractor · 6 weeks",
      cover: null,
      services: ["bim-modeling", "construction-documentation"],
    },
    stage: "Tender",
    intro: "Architectural, structural and MEP models that had to agree with each other before the package went out to tender.",
    facts: [
      { label: "Client", value: "Developer" },
      { label: "Project", value: "Mixed-use tower" },
      { label: "Stage", value: "Tender" },
      { label: "Duration", value: "6 weeks" },
      { label: "Services", value: "Two, one studio" },
    ],
    closingHeading: "Going out to tender soon?",
    audience: "developers",
  },
  {
    card: {
      title: "How buyers specified their own unit before the first phone call",
      slug: "sales-suite-configurator",
      result: "Enquiries arrived pre-configured",
      summary: "A browser configurator covering four unit types and three finish packages, embedded in the sales portal.",
      sector: "Residential",
      highlights: "Residential tower · Developer · 5 weeks",
      cover: SQUARE("grid-02.svg", "Unit configurator floor plan"),
      services: ["3d-web-configurators", "product-furniture-3d-modeling", "3d-marketing-floor-plans"],
    },
    stage: "Sales launch",
    intro: "Buyers who needed to compare unit types and finishes without printed material or a member of staff beside them.",
    facts: [
      { label: "Client", value: "Developer" },
      { label: "Project", value: "Residential tower" },
      { label: "Stage", value: "Sales launch" },
      { label: "Duration", value: "5 weeks" },
      { label: "Services", value: "Three, one studio" },
    ],
    closingHeading: "Want enquiries that arrive already specified?",
    audience: "developers",
  },
];

function toCard(sample: Sample): CaseStudyCard {
  return { ...sample.card, services: sample.card.services.map(serviceLabel) };
}

/** Listing cards, in display order. */
export const PLACEHOLDER_CARDS: CaseStudyCard[] = SAMPLES.map(toCard);

/** A full sample case study, or null for an unknown slug. */
export function placeholderStudy(slug: string): CaseStudy | null {
  const sample = SAMPLES.find((item) => item.card.slug === slug);
  if (!sample) return null;

  return {
    ...toCard(sample),
    stage: sample.stage,
    intro: sample.intro,
    facts: sample.facts,
    hero: {
      image: WIDE("slider-01.svg", "Arrival view, dusk"),
      captionTitle: "Arrival view, dusk.",
      captionText: "The first image a buyer sees, and the one chosen before any modelling began.",
    },
    body: STORY,
    servicesUsed: {
      heading: "Three services, one studio, one model set.",
      lead: "Commissioned separately, this project would have meant three suppliers rebuilding the same geometry three times. Here it was built once.",
      items: sample.card.services.map((slug, index) => ({
        slug,
        note: ["Twelve views, three lighting conditions", "60-second launch film and social cut-downs", "Six villa types, 2D and 3D"][index] ?? null,
        thumbnail: null,
      })),
      audience: sample.audience,
    },
    closingHeading: sample.closingHeading,
  };
}
