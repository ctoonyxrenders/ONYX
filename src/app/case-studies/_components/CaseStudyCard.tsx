// src/app/case-studies/_components/CaseStudyCard.tsx
//
// One case study on the listing page. `featured` is the large first card:
// a wide image, then the title on the left and its highlights on the right.
// The standard card is an image, result, title, summary and services used.

import Image from "next/image";
import Link from "next/link";
import { blurDataURL } from "@/constants";
import { BODY, SMALL } from "@/components/shared/typography";
import type { CaseStudyCard as Card } from "@/lib/sanity";

const RESULT = `${SMALL} uppercase tracking-[0.25em] text-secondary`;

export default function CaseStudyCard({
  study,
  featured = false,
}: {
  study: Card;
  featured?: boolean;
}) {
  return (
    <Link href={`/case-studies/${study.slug}`} className="group block">
      <div
        className={`relative overflow-hidden bg-subtle ${
          featured ? "aspect-[4/3] md:aspect-[21/9]" : "aspect-[4/3]"
        }`}
      >
        {study.cover && (
          <Image
            src={study.cover.url}
            alt={study.cover.alt}
            fill
            sizes={featured ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
            placeholder="blur"
            blurDataURL={blurDataURL}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        )}
      </div>

      {featured ? (
        <div className="mt-5 md:mt-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-10">
          <div className="md:max-w-2xl">
            <p className={RESULT}>{study.result}</p>
            <h2 className="heading leading-tight mt-3 group-hover:text-brand transition-colors">
              {study.title}
            </h2>
          </div>
          <p className={`${SMALL} text-secondary md:text-right shrink-0`}>
            {study.highlights && <span className="block">{study.highlights}</span>}
            <span className="block">{study.sector}</span>
          </p>
        </div>
      ) : (
        <div className="mt-5 md:mt-6">
          <p className={RESULT}>{study.result}</p>
          <h3 className="text-lg md:text-xl lg:text-2xl font-light leading-snug mt-3 group-hover:text-brand transition-colors">
            {study.title}
          </h3>
          {study.summary && (
            <p className={`${BODY} text-secondary mt-3`}>{study.summary}</p>
          )}
          {study.services.length > 0 && (
            <p className={`${SMALL} text-secondary mt-4 pt-4 border-t border-light`}>
              {study.services.join(" · ")}
            </p>
          )}
        </div>
      )}
    </Link>
  );
}
