// src/app/services/_components/ServiceHero.tsx
//
// Full-viewport image hero, pulled up behind the transparent site header (as
// on Home and Who We Help) with matching padding so the text stays clear of
// it. Copy sits bottom-left; a divider and the stats strip close the frame.
// The background crossfades between up to five images (HeroSlideshow).

import { HEADING, BODY, SMALL } from "@/components/shared/typography";
import Lines from "@/components/shared/Lines";
import type { ImageItem } from "@/lib/sanity";
import type { ServiceContent } from "../_types";
import StatsRow from "@/components/shared/StatsRow";
import HeroSlideshow from "./HeroSlideshow";

export default function ServiceHero({
  hero,
  images,
}: {
  hero: ServiceContent["hero"];
  images: ImageItem[];
}) {
  return (
    <section className="relative isolate flex min-h-[100svh] -mt-[var(--header-h)] pt-[var(--header-h)] items-end overflow-hidden">
      <HeroSlideshow images={images} />

      {/* Flat tint plus a bottom-up gradient behind the copy and stats. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/40 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
      />

      <div className="section w-full text-white">
        <div className="max-w-xl xl:max-w-2xl">
          <p className={`${SMALL} uppercase tracking-[0.25em] text-white/70`}>
            {hero.eyebrow}
          </p>

          <h1 className={`${HEADING} mt-4 md:mt-6 leading-tight`}>
            <Lines lines={hero.heading} />
          </h1>

          <p className={`${BODY} mt-6 text-white/85 text-justify`}>{hero.body}</p>
        </div>

        <StatsRow
          stats={hero.stats}
          light
          className="mt-10 md:mt-14 pt-6 md:pt-8 border-t border-white/20"
        />
      </div>
    </section>
  );
}
