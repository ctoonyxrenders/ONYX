// src/sanity/schemaTypes/caseStudy.ts
//
// One document per case study. Everything on /case-studies and on
// /case-studies/<slug> comes from here, copy and images alike, so a new case
// study is published from the studio without touching code.
//
// The story itself is a `body` list of blocks (text section, images, quote),
// so each study can have its own number of sections and images.

import { Rule } from "sanity";
import { navItems, services } from "../../components/shared/nav/navigation";

/** Services offered on the site, for the "Services used" picker. */
const SERVICE_OPTIONS = services.map((service) => ({
  title: service.label,
  value: service.href.replace("/services/", ""),
}));

/** Who We Help pages, for the "See how we work with …" link. */
const AUDIENCE_OPTIONS = navItems
  .flatMap((item) => (item.menu === "cards" ? item.cards : []))
  .filter((card) => card.href.startsWith("/who-we-help/"))
  .map((card) => ({ title: card.label, value: card.href.replace("/who-we-help/", "") }));

const image = (name: string, title: string, description?: string) => ({
  name,
  title,
  description,
  type: "image",
  options: { hotspot: true },
  fields: [
    {
      name: "alt",
      title: "Alt text",
      description: "What the image shows, for screen readers and search engines.",
      type: "string",
    },
  ],
});

/** Bold first part of a caption, then the rest in grey. */
const caption = [
  { name: "captionTitle", title: "Caption title", description: 'Bold, e.g. "Arrival view, dusk."', type: "string" },
  { name: "captionText", title: "Caption text", description: "Follows the title in grey.", type: "text", rows: 2 },
];

export default {
  name: "caseStudy",
  type: "document",
  title: "Case Study",
  groups: [
    { name: "listing", title: "Listing card", default: true },
    { name: "header", title: "Page header" },
    { name: "story", title: "Story" },
    { name: "close", title: "Services & closing" },
  ],
  fields: [
    // ── Listing ────────────────────────────────────────────────
    {
      name: "title",
      title: "Title",
      description: 'The headline, e.g. "How a villa community opened sales with nothing built on site".',
      type: "string",
      group: "listing",
      validation: (r: Rule) => r.required(),
    },
    {
      name: "slug",
      title: "Slug",
      description: "The page address: /case-studies/<slug>.",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      group: "listing",
      validation: (r: Rule) => r.required(),
    },
    {
      name: "order",
      title: "Order",
      description: "Lower numbers come first. The first case study is shown large on the listing page.",
      type: "number",
      group: "listing",
      initialValue: 10,
    },
    {
      name: "result",
      title: "Result",
      description: 'Short outcome above the title, e.g. "Phase one sold before groundbreaking".',
      type: "string",
      group: "listing",
      validation: (r: Rule) => r.required(),
    },
    {
      name: "summary",
      title: "Summary",
      description: "One or two sentences under the title on the listing card.",
      type: "text",
      rows: 3,
      group: "listing",
    },
    {
      name: "sector",
      title: "Sector",
      description: 'e.g. "Residential", "Commercial", "Masterplan", "Interior".',
      type: "string",
      group: "listing",
      validation: (r: Rule) => r.required(),
    },
    {
      name: "highlights",
      title: "Card highlights",
      description: 'Shown beside the large first card, e.g. "48 units · Private developer · 3 weeks".',
      type: "string",
      group: "listing",
    },
    {
      ...image("cover", "Cover image", "The listing card image. Landscape."),
      group: "listing",
      validation: (r: Rule) => r.required(),
    },

    // ── Page header ────────────────────────────────────────────
    {
      name: "stage",
      title: "Stage",
      description: 'Follows the sector in the label above the title, e.g. "Off-plan launch".',
      type: "string",
      group: "header",
    },
    {
      name: "intro",
      title: "Introduction",
      description: "The paragraph under the title.",
      type: "text",
      rows: 4,
      group: "header",
      validation: (r: Rule) => r.required(),
    },
    {
      name: "facts",
      title: "Project facts",
      description: "The row under the introduction: Client, Project, Stage, Duration, Services…",
      type: "array",
      group: "header",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", title: "Label", type: "string", validation: (r: Rule) => r.required() },
            { name: "value", title: "Value", type: "string", validation: (r: Rule) => r.required() },
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        },
      ],
      validation: (r: Rule) => r.max(6),
    },
    {
      name: "hero",
      title: "Hero image",
      description: "Full-width image under the header.",
      type: "object",
      group: "header",
      fields: [image("image", "Image"), ...caption],
    },

    // ── Story ──────────────────────────────────────────────────
    {
      name: "body",
      title: "Story",
      description: "The case study, top to bottom. Add sections, images and quotes in any order.",
      type: "array",
      group: "story",
      of: [
        {
          name: "textSection",
          title: "Text section",
          type: "object",
          fields: [
            { name: "label", title: "Label", description: 'Small uppercase label, e.g. "The situation".', type: "string" },
            { name: "heading", title: "Heading", type: "string", validation: (r: Rule) => r.required() },
            { name: "lead", title: "Lead paragraph", description: "Darker opening paragraph.", type: "text", rows: 3 },
            {
              name: "paragraphs",
              title: "Paragraphs",
              type: "array",
              of: [{ type: "text", rows: 4 }],
            },
            {
              name: "listStyle",
              title: "List style",
              type: "string",
              options: { list: [{ title: "Numbered (01, 02…)", value: "numbered" }, { title: "Arrows (→)", value: "arrow" }], layout: "radio" },
              initialValue: "numbered",
            },
            {
              name: "items",
              title: "List items",
              description: "Optional ruled list. The bold part comes first.",
              type: "array",
              of: [
                {
                  type: "object",
                  fields: [
                    { name: "title", title: "Bold part", description: 'e.g. "Days 1–2 · Drawing review." or "12 exterior views"', type: "string" },
                    { name: "text", title: "Text", type: "text", rows: 2 },
                  ],
                  preview: { select: { title: "title", subtitle: "text" } },
                },
              ],
            },
            {
              name: "stats",
              title: "Figures",
              description: 'Optional row of figures, e.g. "3 weeks" / "Brief to full delivery".',
              type: "array",
              of: [
                {
                  type: "object",
                  fields: [
                    { name: "value", title: "Value", type: "string", validation: (r: Rule) => r.required() },
                    { name: "label", title: "Label", type: "string", validation: (r: Rule) => r.required() },
                  ],
                  preview: { select: { title: "value", subtitle: "label" } },
                },
              ],
              validation: (r: Rule) => r.max(4),
            },
          ],
          preview: { select: { title: "heading", subtitle: "label" }, prepare: ({ title, subtitle }: any) => ({ title, subtitle: `Text · ${subtitle ?? ""}` }) },
        },
        {
          name: "imageRow",
          title: "Images",
          type: "object",
          fields: [
            {
              name: "images",
              title: "Images",
              description: "One to three, shown side by side.",
              type: "array",
              of: [image("image", "Image")],
              validation: (r: Rule) => r.required().min(1).max(3),
            },
            {
              name: "width",
              title: "Width",
              type: "string",
              options: { list: [{ title: "Wide (page width)", value: "wide" }, { title: "Text column", value: "column" }], layout: "radio" },
              initialValue: "wide",
            },
            ...caption,
          ],
          preview: {
            select: { title: "captionTitle", media: "images.0" },
            prepare: ({ title, media }: any) => ({ title: title ?? "Images", subtitle: "Images", media }),
          },
        },
        {
          name: "quote",
          title: "Quote",
          type: "object",
          fields: [
            { name: "text", title: "Quote", type: "text", rows: 3, validation: (r: Rule) => r.required() },
            { name: "attribution", title: "Attribution", description: 'e.g. "Development director · Name available on request".', type: "string" },
          ],
          preview: { select: { title: "text", subtitle: "attribution" } },
        },
      ],
    },

    // ── Services & closing ─────────────────────────────────────
    {
      name: "servicesUsed",
      title: "Services used",
      type: "object",
      group: "close",
      fields: [
        { name: "heading", title: "Heading", description: 'e.g. "Three services, one studio, one model set."', type: "string" },
        { name: "lead", title: "Lead paragraph", type: "text", rows: 3 },
        {
          name: "items",
          title: "Services",
          type: "array",
          of: [
            {
              type: "object",
              fields: [
                { name: "service", title: "Service", type: "string", options: { list: SERVICE_OPTIONS }, validation: (r: Rule) => r.required() },
                { name: "note", title: "Note", description: 'What it was used for, e.g. "Twelve views, three lighting conditions".', type: "string" },
              ],
              preview: { select: { title: "service", subtitle: "note" } },
            },
          ],
        },
        {
          name: "audience",
          title: "Audience link",
          description: 'Adds "See how we work with …" under the list.',
          type: "string",
          options: { list: AUDIENCE_OPTIONS },
        },
      ],
    },
    {
      name: "closingHeading",
      title: "Closing heading",
      description: 'The band above the footer, e.g. "Launching something with nothing on site yet?".',
      type: "string",
      group: "close",
    },
  ],
  orderings: [{ title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "result", media: "cover" } },
};
