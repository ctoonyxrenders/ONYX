// src/app/services/_components/ServiceSection.tsx
//
// Shell for every numbered text section: "01 — The brief" label, heading, then
// the section's own content. Uses the shared .section rhythm and gutters, and
// from lg runs from the side menu column to the right gutter, like the full
// width of every other page. The scroll margin stops a menu jump from hiding
// the heading under the fixed header.

import { HEADING, SMALL } from "@/components/shared/typography";
import Lines from "@/components/shared/Lines";
import { sectionLabel, type ServiceSectionId } from "./sections";

/** Side menu width (12rem, StickyNav w-48) plus a 6rem gap before the text. */
export const NAV_INDENT = "lg:pl-[18rem]";

/** NAV_INDENT for an element that also carries the .section gutter. */
export const NAV_COLUMN = "lg:pl-[calc(var(--gutter)+18rem)]";

export default function ServiceSection({
  id,
  number,
  heading,
  children,
}: {
  id: ServiceSectionId;
  /** "01", "02", … from sectionNumber(). */
  number: string;
  /** Each entry renders on its own line. */
  heading: string[];
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`section scroll-mt-[var(--header-h)] ${NAV_COLUMN}`}
    >
      <div>
        <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary`}>
          {number} — {sectionLabel(id)}
        </p>

        <h2 id={`${id}-heading`} className={`${HEADING} mt-4 md:mt-6 leading-tight`}>
          <Lines lines={heading} />
        </h2>

        <div className="mt-6 md:mt-8">{children}</div>
      </div>
    </section>
  );
}
