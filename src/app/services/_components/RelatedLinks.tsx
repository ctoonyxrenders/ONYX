// src/app/services/_components/RelatedLinks.tsx
//
// The close of the Questions section: audience chips linking to the Who We
// Help pages, then "Often combined with" rows linking to related services.
// Related services are given by slug and resolved against navigation.ts, so
// their labels and URLs always match the menu and can never point at a
// service that does not exist.

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BODY, SMALL } from "@/components/shared/typography";
import { services } from "@/components/shared/nav/navigation";
import type { CtaLink } from "../_types";

export default function RelatedLinks({
  audiences,
  related,
}: {
  audiences: CtaLink[];
  /** Service slugs, e.g. "interior-visualization". */
  related: string[];
}) {
  const relatedServices = related
    .map((slug) => services.find((service) => service.href === `/services/${slug}`))
    .filter((service) => service !== undefined);

  return (
    <div className="mt-8 md:mt-10">
      <ul className="flex flex-wrap gap-2 md:gap-3">
        {audiences.map((audience) => (
          <li key={audience.label}>
            <Link
              href={audience.href}
              className={`${SMALL} inline-block rounded-full border border-light px-3 md:px-4 py-1.5 hover:border-brand hover:text-brand transition-colors`}
            >
              {audience.label}
            </Link>
          </li>
        ))}
      </ul>

      {relatedServices.length > 0 && (
        <ul className="mt-6 md:mt-8 border-b border-light">
          {relatedServices.map((service) => (
            <li
              key={service.href}
              className="flex items-center justify-between gap-4 border-t border-light py-3 md:py-4"
            >
              <span className={`${BODY} text-secondary`}>Often combined with</span>
              <Link
                href={service.href}
                className={`${BODY} group inline-flex items-center gap-2 font-bold text-right hover:text-brand transition-colors`}
              >
                {service.label}
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
