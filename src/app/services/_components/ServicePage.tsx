// src/app/services/_components/ServicePage.tsx
//
// THE single service layout. Every service route renders this; only the
// content object and the Sanity media change between them. Every section
// owns the shared .section rhythm and none adds outer margins, so the gaps
// match on every page. Sections are added here one at a time.

import type { ServicePageMedia } from "@/lib/sanity";
import type { ServiceContent } from "../_types";
import * as placeholders from "../_placeholders";
import ServiceHero from "./ServiceHero";
import StickyNav from "./StickyNav";
import ServiceSection from "./ServiceSection";
import Prose from "./Prose";
import ImageBand from "./ImageBand";
import DefinitionList from "./DefinitionList";
import NumberedSteps from "./NumberedSteps";
import CompareSlider from "@/components/shared/CompareSlider";
import InlineCta from "./InlineCta";
import StatsRow from "@/components/shared/StatsRow";
import ArrowLink from "@/components/shared/ArrowLink";
import RangeSection from "./RangeSection";
import RelatedLinks from "./RelatedLinks";
import FAQ from "@/components/home/FAQ";
import ArrowList from "./ArrowList";
import ActionButtons from "./ActionButtons";
import { pageSections, sectionNumber, type ServiceSectionId } from "./sections";
import FooterCTA from "@/components/shared/FooterCTA";

export default function ServicePage({
  content,
  media,
}: {
  content: ServiceContent;
  media: ServicePageMedia;
}) {
  // Sections this page renders; numbering skips the ones it leaves out.
  const sections = pageSections(Boolean(content.ready));
  const number = (id: ServiceSectionId) => sectionNumber(id, sections);

  return (
    <>
      <ServiceHero
        hero={content.hero}
        images={media.hero.length ? media.hero : placeholders.hero}
      />

      {/* Page body. The side menu spans all of it; full-width bands (z-10)
          slide over the menu, text sections leave its column clear. */}
      <div className="relative bg-white">
        <StickyNav sections={sections} />

        <ServiceSection id="brief" number={number("brief")} heading={content.brief.heading}>
          <Prose lead={content.brief.lead} blocks={content.brief.blocks} />
        </ServiceSection>

        <ImageBand
          images={[media.feature ?? placeholders.feature]}
          frame="h-[100svh]"
        />

        <ServiceSection id="receive" number={number("receive")} heading={content.receive.heading}>
          <DefinitionList items={content.receive.items} />
        </ServiceSection>

        <ImageBand
          images={media.strip.length === 3 ? media.strip : placeholders.strip}
          frame="aspect-[4/3] sm:aspect-[3/4]"
        />

        <ServiceSection id="process" number={number("process")} heading={content.process.heading}>
          {content.process.lead && <Prose lead={content.process.lead} />}
          <CompareSlider
            before={{ src: (media.comparison.clay ?? placeholders.clay).url, alt: "Clay model" }}
            after={{ src: (media.comparison.final ?? placeholders.final).url, alt: "Final render" }}
            label="Compare clay model with final render"
            sizes="(max-width: 1024px) 100vw, 75vw"
            className="aspect-[16/9] lg:aspect-[21/9] rounded-lg mt-8 md:mt-10"
            start={50}
            beforeTag="Clay"
            afterTag="Final"
          />
          <div className="mt-8 md:mt-10">
            <NumberedSteps items={content.process.steps} />
          </div>
        </ServiceSection>

        <InlineCta cta={content.inlineCta} />

        <ServiceSection id="terms" number={number("terms")} heading={content.terms.heading}>
          <DefinitionList items={content.terms.items} />
        </ServiceSection>

        {content.ready && (
          <ServiceSection id="ready" number={number("ready")} heading={content.ready.heading}>
            <Prose lead={content.ready.lead} blocks={content.ready.blocks} />
            <div className="mt-8 md:mt-10">
              <ArrowList items={content.ready.points} />
            </div>
            <ActionButtons actions={content.ready.actions} className="mt-8 md:mt-10" />
          </ServiceSection>
        )}

        <ServiceSection id="proof" number={number("proof")} heading={content.proof.heading}>
          <Prose lead={content.proof.lead} blocks={content.proof.blocks} />
          <StatsRow
            stats={content.proof.stats}
            className="mt-8 md:mt-10 py-5 md:py-6 border-y border-light"
          />
          <ArrowLink href={content.proof.link.href} className="mt-6 md:mt-8">
            {content.proof.link.label}
          </ArrowLink>
        </ServiceSection>

        <RangeSection
          range={content.range}
          images={media.range.length ? media.range : placeholders.range}
        />

        <ServiceSection id="questions" number={number("questions")} heading={content.questions.heading}>
          {/* The Home page accordion, with the Home page's spacing. */}
          <div className="flex flex-col gap-4 md:gap-6">
            {content.questions.faqs.map((item) => (
              <FAQ key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
          <RelatedLinks
            audiences={content.questions.audiences}
            related={content.questions.related}
          />
        </ServiceSection>
      </div>

      {/* The site-wide closing band, with this service's copy. Outside the
          page body, so the side menu stops above it. An empty eyebrow hides
          the Home page's default line. */}
      <FooterCTA
        eyebrow=""
        heading={content.closingCta.heading}
        actions={content.closingCta.actions}
        note={content.closingCta.note}
        image={media.cta?.url}
      />
    </>
  );
}
