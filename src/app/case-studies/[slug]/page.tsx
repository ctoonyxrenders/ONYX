// src/app/case-studies/[slug]/page.tsx
//
// One case study, built entirely from its Sanity "Case Study" document:
//   header (label, title, intro, project facts) → full-bleed hero image →
//   story blocks in the order set in Sanity → services used →
//   next case studies → closing band.
// A slug with no published document is a 404.

export const revalidate = 60;

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HEADING, BODY, SMALL } from "@/components/shared/typography";
import FooterCTA from "@/components/shared/FooterCTA";
import StoryFigure from "../_components/StoryFigure";
import StoryBlock from "../_components/StoryBlock";
import ServicesUsed from "../_components/ServicesUsed";
import MoreStudies from "../_components/MoreStudies";
import { CLOSING_ACTIONS, CLOSING_NOTE } from "../_lib";
import { getCaseStudies, getCaseStudy } from "../_data";

export async function generateStaticParams() {
  const studies = await getCaseStudies();
  return studies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) return {};
  return {
    title: `${study.title} | Onyx Renders LLC`,
    description: study.summary ?? study.intro,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [study, studies] = await Promise.all([
    getCaseStudy(slug),
    getCaseStudies(),
  ]);
  if (!study) notFound();

  const label = ["Case study", [study.sector, study.stage].filter(Boolean).join(" · ")]
    .filter(Boolean)
    .join(" — ");

  return (
    // White page, pulled up behind the transparent header as on the job pages.
    <article className="flow-root bg-white -mt-[var(--header-h)] pt-[var(--header-h)]">
      <header className="section">
        <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary`}>{label}</p>
        <h1 className={`${HEADING} leading-tight mt-4 md:mt-6 max-w-4xl`}>{study.title}</h1>
        <p className={`${BODY} text-secondary text-justify mt-6 md:mt-8 max-w-3xl`}>
          {study.intro}
        </p>

        {study.facts.length > 0 && (
          <dl className="mt-10 md:mt-14 py-5 md:py-6 border-y border-light grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-6">
            {study.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse">
                <dd className={`${BODY} text-black mt-2`}>{fact.value}</dd>
                <dt className={`${SMALL} uppercase tracking-[0.2em] text-secondary`}>
                  {fact.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </header>

      {study.hero?.image && (
        <StoryFigure
          images={[study.hero.image]}
          captionTitle={study.hero.captionTitle}
          captionText={study.hero.captionText}
          frame="aspect-[4/3] md:aspect-[21/9]"
          sizes="100vw"
          captionClassName="px-[var(--gutter)]"
          priority
        />
      )}

      {/* The story, then services used and the next studies, all on one
          vertical rhythm so the gaps between blocks always match. */}
      <div className="section flex flex-col gap-16 md:gap-24">
        {study.body.map((block) => (
          <StoryBlock key={block.key} block={block} />
        ))}

        {study.servicesUsed && <ServicesUsed servicesUsed={study.servicesUsed} />}

        <MoreStudies studies={studies} current={study.slug} />
      </div>

      <FooterCTA
        eyebrow=""
        heading={[study.closingHeading ?? "Your project is probably closer to this one than you think."]}
        actions={CLOSING_ACTIONS}
        note={CLOSING_NOTE}
      />
    </article>
  );
}
