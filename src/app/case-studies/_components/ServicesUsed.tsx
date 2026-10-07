// src/app/case-studies/_components/ServicesUsed.tsx
//
// "Services used": label, heading, lead, then one ruled row per service with
// its thumbnail (the first hero image of that service's Sanity media), name,
// note and an arrow to the service page. Optionally ends with a link to the
// matching Who We Help page.

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HEADING, BODY, SMALL } from "@/components/shared/typography";
import type { CaseStudy } from "@/lib/sanity";
import ArrowLink from "@/app/services/_components/ArrowLink";
import { audienceLabel, serviceLabel } from "../_lib";
import { PROSE } from "./StoryBlock";

export default function ServicesUsed({
  servicesUsed,
}: {
  servicesUsed: NonNullable<CaseStudy["servicesUsed"]>;
}) {
  const audience = servicesUsed.audience ? audienceLabel(servicesUsed.audience) : null;

  return (
    <section>
      <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary`}>Services used</p>
      {servicesUsed.heading && (
        <h2 className={`${HEADING} leading-tight mt-4 md:mt-6`}>{servicesUsed.heading}</h2>
      )}
      {servicesUsed.lead && (
        <p className={`${BODY} ${PROSE} text-black text-justify mt-6 md:mt-8`}>{servicesUsed.lead}</p>
      )}

      {servicesUsed.items.length > 0 && (
        <ul className="mt-8 md:mt-10 border-t border-light">
          {servicesUsed.items.map((item) => (
            <li key={item.slug} className="border-b border-light">
              <Link
                href={`/services/${item.slug}`}
                className="group flex items-center gap-4 md:gap-5 py-4"
              >
                <span className="relative w-16 md:w-[4.5rem] aspect-[7/5] shrink-0 overflow-hidden bg-subtle">
                  {item.thumbnail && (
                    <Image
                      src={item.thumbnail.url}
                      alt=""
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  )}
                </span>
                <span className="flex-1 min-w-0">
                  <span className={`${BODY} block font-semibold text-black group-hover:text-brand transition-colors`}>
                    {serviceLabel(item.slug)}
                  </span>
                  {item.note && (
                    <span className={`${SMALL} block text-secondary mt-1`}>{item.note}</span>
                  )}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 text-black group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {audience && (
        <ArrowLink href={`/who-we-help/${servicesUsed.audience}`} className="mt-6 md:mt-8">
          See how we work with {audience.toLowerCase()}
        </ArrowLink>
      )}
    </section>
  );
}
