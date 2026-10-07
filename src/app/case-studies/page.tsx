// src/app/case-studies/page.tsx
//
// Listing of every case study. All case study content comes from Sanity
// ("Case Study" documents); publishing one there adds it here within a minute.

export const revalidate = 60;

import type { Metadata } from "next";
import { HEADING, BODY } from "@/components/shared/typography";
import Lines from "@/components/shared/Lines";
import FooterCTA from "@/components/shared/FooterCTA";
import CaseStudyList from "./_components/CaseStudyList";
import { CLOSING_ACTIONS, CLOSING_NOTE } from "./_lib";
import { getCaseStudies } from "./_data";

export const metadata: Metadata = {
  title: "Case Studies | Onyx Renders LLC",
  description:
    "Every project listed by what it achieved: the situation the client was in, the decision we made, and what happened next.",
};

export default async function CaseStudiesPage() {
  const studies = await getCaseStudies();

  return (
    // White page, pulled up behind the transparent header as on the job pages.
    <div className="flow-root bg-white -mt-[var(--header-h)] pt-[var(--header-h)]">
      <section className="section">
        <h1 className={`${HEADING} leading-tight`}>
          <Lines lines={["Every project here is listed", "by what it achieved."]} />
        </h1>
        <p className={`${BODY} text-secondary mt-6 max-w-2xl`}>
          Not by what it looked like. Each one explains the situation the client was in,
          the decision we made, and what happened next.
        </p>

        <CaseStudyList studies={studies} />
      </section>

      <FooterCTA
        eyebrow=""
        heading={["Your project is probably", "closer to one of these", "than you think."]}
        actions={CLOSING_ACTIONS}
        note={CLOSING_NOTE}
      />
    </div>
  );
}
