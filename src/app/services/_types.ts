// src/app/services/_types.ts
//
// The copy contract for one service page on the new layout. Images come from
// Sanity (ServicePageMedia in lib/sanity.ts); everything
// here is copy. Sections are added one at a time as they are built.

/** A short figure with a label under it, e.g. "48h" / "First draft". */
export interface Stat {
  value: string;
  label: string;
}

export interface CtaLink {
  label: string;
  href: string;
}

/** A bold title with a description: What You Receive and The Terms rows. */
export interface TextItem {
  title: string;
  body: string;
}

/** A body paragraph, or a pull quote with a rule on its left. */
export type ProseBlock = string | { quote: string };

export interface ServiceContent {
  /** Must match the slug of the href in navigation.ts. */
  slug: string;

  meta: {
    title: string;
    description: string;
  };

  hero: {
    /** e.g. "Visualization & CGI — Exterior". Shown uppercase. */
    eyebrow: string;
    /** Each entry renders on its own line. */
    heading: string[];
    body: string;
    /** The strip under the divider. Any count; four fill the row. */
    stats: Stat[];
  };

  /** 01 — The brief. */
  brief: {
    /** Each entry renders on its own line. */
    heading: string[];
    /** Darker opening paragraph. */
    lead: string;
    blocks: ProseBlock[];
  };

  /** 02 — What you receive. */
  receive: {
    /** Each entry renders on its own line. */
    heading: string[];
    /** Ruled rows; any count. */
    items: TextItem[];
  };

  /** 03 — How it is made. The clay/final images come from Sanity. */
  process: {
    /** Each entry renders on its own line. */
    heading: string[];
    /** Optional paragraph between the heading and the slider. */
    lead?: string;
    /** Numbered ruled steps; any count. */
    steps: TextItem[];
  };

  /** Brand band between How It Is Made and The Terms. */
  inlineCta: {
    text: string;
    note: string;
    action: CtaLink;
  };

  /** 04 — The terms. */
  terms: {
    /** Each entry renders on its own line. */
    heading: string[];
    /** Ruled rows; any count. */
    items: TextItem[];
  };

  /** If you are not ready. Optional; when left out, the section is skipped
   *  and the sections after it renumber. */
  ready?: {
    /** Each entry renders on its own line. */
    heading: string[];
    lead: string;
    blocks: ProseBlock[];
    /** Arrow list of reassurances. */
    points: string[];
    /** First is the solid button, the rest are outlined. */
    actions: CtaLink[];
  };

  /** Proof: one case study. */
  proof: {
    /** Each entry renders on its own line. */
    heading: string[];
    lead: string;
    blocks: ProseBlock[];
    stats: Stat[];
    link: CtaLink;
  };

  /** The Range: images and their titles come from Sanity. */
  range: {
    heading: string;
    link: CtaLink;
  };

  /** Questions. */
  questions: {
    /** Each entry renders on its own line. */
    heading: string[];
    faqs: { question: string; answer: string }[];
    /** Chips linking to the Who We Help pages. */
    audiences: CtaLink[];
    /** "Often combined with" services, by slug from navigation.ts. */
    related: string[];
  };

  /** Closing band above the footer (the site-wide FooterCTA). */
  closingCta: {
    /** Each entry renders on its own line. */
    heading: string[];
    /** First is the solid white button, the rest are outlines. */
    actions: CtaLink[];
    note: string;
  };
}
