// src/app/case-studies/_components/MoreStudies.tsx
//
// "Next case study" and "Also": the two studies that follow this one in the
// display order set in Sanity, wrapping round at the end of the list.

import Image from "next/image";
import Link from "next/link";
import { blurDataURL } from "@/constants";
import { SMALL } from "@/components/shared/typography";
import type { CaseStudyCard } from "@/lib/sanity";

export default function MoreStudies({
  studies,
  current,
}: {
  studies: CaseStudyCard[];
  current: string;
}) {
  const others = studies.filter((study) => study.slug !== current);
  if (!others.length) return null;

  // Start from the study after this one, so "next" follows the listing order.
  const index = studies.findIndex((study) => study.slug === current);
  const after = studies.slice(index + 1).concat(studies.slice(0, Math.max(index, 0)));
  const picks = (index === -1 ? others : after).slice(0, 2);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-6 lg:gap-8">
      {picks.map((study, position) => (
        <Link key={study.slug} href={`/case-studies/${study.slug}`} className="group block">
          <div className="relative aspect-[16/9] overflow-hidden bg-subtle">
            {study.cover && (
              <Image
                src={study.cover.url}
                alt={study.cover.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={blurDataURL}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
            )}
          </div>
          <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary mt-4 md:mt-5`}>
            {position === 0 ? "Next case study" : "Also"}
          </p>
          <p className="text-lg md:text-xl font-light leading-snug mt-2 group-hover:text-brand transition-colors">
            {study.title}
          </p>
        </Link>
      ))}
    </div>
  );
}
