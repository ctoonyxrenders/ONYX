// src/components/shared/StatsRow.tsx
//
// A row of short figures with a label under each: the hero strip (light, on
// the photo) and the Proof figures (dark, on white). Two per row on phones,
// one row from sm. The caller adds rules and spacing through `className`.

import { SMALL } from "@/components/shared/typography";

/** A short figure with a label under it, e.g. "48h" / "First draft". */
export interface Stat {
  value: string;
  label: string;
}

export default function StatsRow({
  stats,
  light = false,
  className = "",
}: {
  stats: Stat[];
  /** White text, for use over an image. */
  light?: boolean;
  className?: string;
}) {
  return (
    <dl
      className={`grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 md:gap-x-12 gap-y-6 ${className}`}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse">
          <dt className={`${SMALL} mt-1 ${light ? "text-white/70" : "text-secondary"}`}>
            {stat.label}
          </dt>
          <dd className={`text-xl md:text-2xl font-light ${light ? "text-white" : "text-black"}`}>
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
