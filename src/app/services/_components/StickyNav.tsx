// src/app/services/_components/StickyNav.tsx
//
// Desktop side menu: proposal button, note and the numbered section list.
// It spans the full height of the page body and sticks below the header;
// full-width image bands sit above it (z-10) and slide over it as they pass.
// Plain anchor links, no client JavaScript. Hidden below lg, where the page
// is a single column.

import Link from "next/link";
import { SMALL } from "@/components/shared/typography";
import { sectionLabel, sectionNumber, type ServiceSectionId } from "./sections";

const PROPOSAL_HREF = "/studio/#scheduleCall";

export default function StickyNav({ sections }: { sections: ServiceSectionId[] }) {
  return (
    <aside
      aria-label="On this page"
      className="hidden lg:block absolute inset-y-0 left-[var(--gutter)] w-48 py-[var(--section-y)]"
    >
      <div className="sticky top-[calc(var(--header-h)+2rem)]">
        <Link
          href={PROPOSAL_HREF}
          className="btn-pill btn-theme hover:bg-[#0e3035] inline-flex justify-center w-full min-w-0 lg:px-4"
        >
          Request a Proposal
        </Link>
        <p className={`${SMALL} mt-3 text-secondary`}>
          4 questions. Scoped reply in 24 hours.
        </p>

        <ol className="mt-8 flex flex-col">
          {sections.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="group block border-l border-light hover:border-brand pl-3 py-2 transition-colors"
              >
                <span className={`${SMALL} block text-secondary`}>
                  {sectionNumber(id, sections)}
                </span>
                <span className={`${SMALL} block text-black group-hover:text-brand transition-colors`}>
                  {sectionLabel(id)}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
