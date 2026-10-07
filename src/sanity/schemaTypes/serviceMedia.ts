// src/sanity/schemaTypes/serviceMedia.ts
//
// Media only: images, no text. All copy, FAQs, headings and CTA labels live
// in src/app/services/_content — by design.
//
// One document per service.

import { Rule } from "sanity";

export default {
  name: "serviceMedia",
  type: "document",
  title: "Service Page Media",
  fields: [
    {
      name: "title",
      title: "Service Name",
      description: "Studio label only. Never rendered on the website.",
      type: "string",
      validation: (Rule: Rule) => Rule.required(),
    },
    {
      name: "slug",
      title: "Service Slug",
      description:
        'Must match the route exactly, e.g. "interior-visualization" for /services/interior-visualization.',
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule: Rule) => Rule.required(),
    },

    // ── Service page ────────────────────────────────────────────
    {
      name: "heroImages",
      title: "Hero Images",
      description:
        "Full-screen background behind the page title. Up to five; with more than one they crossfade every few seconds, in this order. Landscape, 2560px wide or more.",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule: Rule) => Rule.max(5).error("At most five"),
    },
    {
      name: "feature",
      title: "Feature Image",
      description: "Full-screen image after The Brief. Landscape, 2560 × 1440 px or larger.",
      type: "object",
      fields: [{ name: "image", title: "Image", type: "image", options: { hotspot: true } }],
    },
    {
      name: "strip",
      title: "Three-Image Strip",
      description: "Three images side by side after What You Receive. Portrait 3:4, 1200 × 1600 px.",
      type: "object",
      fields: [
        {
          name: "images",
          title: "Images",
          description: "Exactly three, left to right.",
          type: "array",
          of: [{ type: "image", options: { hotspot: true } }],
          validation: (Rule: Rule) => Rule.length(3).error("Exactly three images"),
        },
      ],
    },
    {
      name: "comparison",
      title: "Clay / Final Comparison",
      description: "The drag-to-compare slider in How It Is Made. Same camera for both.",
      type: "object",
      fields: [
        { name: "clay", title: "Clay image", type: "image", options: { hotspot: true } },
        { name: "final", title: "Final image", type: "image", options: { hotspot: true } },
      ],
    },
    {
      name: "ctaImage",
      title: "Closing CTA Image",
      description:
        "Background behind the closing band above the footer (Request a Proposal / Book a Call). Landscape, 2560 × 1100 px or larger. A dark overlay is added automatically. Leave empty to use the Home page image.",
      type: "image",
      options: { hotspot: true },
    },
    {
      name: "range",
      title: "The Range",
      description: "Up to six project images across project types, shown as a scrolling marquee. 4:3, 1600 × 1200 px.",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule: Rule) => Rule.max(6).error("At most six"),
    },
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
};
