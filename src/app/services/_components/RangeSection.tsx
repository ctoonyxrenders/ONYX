// src/app/services/_components/RangeSection.tsx
//
// The Range: label and heading in the text column, then up to six project
// images from Sanity in an endless marquee across the full page width, then a
// link to the gallery. Not numbered and
// not in the side menu. z-10 and a white background let it slide over the
// side menu, as the bands do.
//
// The marquee reuses the Home logo marquee's keyframes (.slider): the set is
// rendered three times and moved by a third, so it loops without a seam. It
// pauses on hover and stops for reduced motion (globals.css). Spacing is
// padding on each card, not flex gap, so all three copies are exactly equal
// in width and the loop point lines up. The two repeats are hidden from
// assistive technology.

import Image from "next/image";
import { blurDataURL } from "@/constants";
import { HEADING, SMALL } from "@/components/shared/typography";
import styles from "@/components/home/home.module.css";
import type { ImageItem } from "@/lib/sanity";
import type { ServiceContent } from "../_types";
import { NAV_INDENT } from "./ServiceSection";
import ArrowLink from "./ArrowLink";

const COPIES = 3;

export default function RangeSection({
  range,
  images,
}: {
  range: ServiceContent["range"];
  images: ImageItem[];
}) {
  return (
    <section aria-labelledby="range-heading" className="section relative z-10 bg-white">
      <div className={NAV_INDENT}>
        <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary`}>The range</p>
        <h2 id="range-heading" className={`${HEADING} mt-4 md:mt-6 leading-tight`}>
          {range.heading}
        </h2>
      </div>

      {/* Full-bleed: the negative margin cancels the section gutter. */}
      <div className="mt-10 md:mt-14 -mx-[var(--gutter)] overflow-hidden">
        <ul
          style={{ animationDuration: `${images.length * 8}s` }}
          className={`flex w-max ${styles.slider}`}
        >
          {Array.from({ length: COPIES }, (_, copy) =>
            images.map((image, index) => (
              <li
                key={`${copy}-${index}-${image.url}`}
                aria-hidden={copy > 0 || undefined}
                className="w-64 md:w-80 lg:w-96 shrink-0 pr-2 md:pr-3"
              >
                <div className="relative aspect-[4/3] bg-subtle">
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 256px, (max-width: 1024px) 320px, 384px"
                    placeholder="blur"
                    blurDataURL={blurDataURL}
                    className="object-cover"
                  />
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <ArrowLink href={range.link.href} className="mt-6 md:mt-8">
        {range.link.label}
      </ArrowLink>
    </section>
  );
}
