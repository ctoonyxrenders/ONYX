// src/app/case-studies/_components/StoryBlock.tsx
//
// Renders one block of a case study's story, in the order set in Sanity:
//   textSection  label, heading, lead, paragraphs, ruled list, figures
//   imageRow     one to three images, page width or text-column width
//   quote        pull quote with attribution, between two rules
// Everything aligns to the page's standard gutters (.section), like the
// service and Who We Help pages. Only running paragraphs are capped at a
// comfortable line length (PROSE), as on the service pages.

import { HEADING, BODY, SMALL } from "@/components/shared/typography";
import type { CaseStudyBlock } from "@/lib/sanity";
import StatsRow from "@/app/services/_components/StatsRow";
import StoryFigure from "./StoryFigure";

/** Line-length cap for running text and column-width images. */
export const PROSE = "max-w-4xl";

const LABEL = `${SMALL} uppercase tracking-[0.25em] text-secondary`;

export default function StoryBlock({ block }: { block: CaseStudyBlock }) {
  if (block.type === "imageRow") {
    const wide = block.width === "wide";
    return (
      <div className={wide ? "" : PROSE}>
        <StoryFigure
          images={block.images}
          captionTitle={block.captionTitle}
          captionText={block.captionText}
          frame={block.images.length > 1 ? "aspect-[4/3]" : wide ? "aspect-[16/9]" : "aspect-[4/3]"}
          sizes={wide ? `(max-width: 640px) 100vw, ${Math.round(100 / block.images.length)}vw` : "(max-width: 1024px) 100vw, 896px"}
        />
      </div>
    );
  }

  if (block.type === "quote") {
    return (
      <figure className="py-8 md:py-10 border-y border-light">
        <blockquote className={`${PROSE} text-xl md:text-2xl lg:text-3xl font-light leading-snug text-black`}>
          {block.text}
        </blockquote>
        {block.attribution && (
          <figcaption className={`${SMALL} text-secondary mt-5`}>{block.attribution}</figcaption>
        )}
      </figure>
    );
  }

  return (
    <section>
      {block.label && <p className={LABEL}>{block.label}</p>}
      <h2 className={`${HEADING} leading-tight ${block.label ? "mt-4 md:mt-6" : ""}`}>
        {block.heading}
      </h2>

      {(block.lead || block.paragraphs.length > 0) && (
        <div className={`${PROSE} mt-6 md:mt-8 flex flex-col gap-4 md:gap-6`}>
          {block.lead && <p className={`${BODY} text-black text-justify`}>{block.lead}</p>}
          {block.paragraphs.map((paragraph) => (
            <p key={paragraph} className={`${BODY} text-secondary text-justify`}>
              {paragraph}
            </p>
          ))}
        </div>
      )}

      {block.items.length > 0 && (
        <ol className="mt-8 md:mt-10 border-t border-light">
          {block.items.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className="flex gap-4 md:gap-6 py-4 md:py-5 border-b border-light"
            >
              <span aria-hidden="true" className={`${BODY} shrink-0 w-6 md:w-8 text-black`}>
                {block.listStyle === "arrow" ? "→" : String(index + 1).padStart(2, "0")}
              </span>
              <p className={`${BODY} text-secondary`}>
                {item.title && <span className="font-semibold text-black">{item.title} </span>}
                {item.text}
              </p>
            </li>
          ))}
        </ol>
      )}

      {block.stats.length > 0 && (
        <StatsRow
          stats={block.stats}
          className="mt-8 md:mt-10 py-6 md:py-8 border-y border-light"
        />
      )}
    </section>
  );
}
