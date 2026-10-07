// src/app/services/_components/InlineCta.tsx
//
// Thin full-width brand band between sections: one line and a note on the
// left, a white pill on the right. Stacks on phones. z-10 lets it slide over
// the sticky side menu like the image bands.

import Link from "next/link";
import { BODY, SMALL } from "@/components/shared/typography";
import { BUTTON_WHITE } from "@/components/shared/buttonStyles";
import type { ServiceContent } from "../_types";

export default function InlineCta({ cta }: { cta: ServiceContent["inlineCta"] }) {
  return (
    <aside className="relative z-10 bg-[#114046] text-white px-[var(--gutter)] py-6 md:py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5 md:gap-10">
      <div>
        <p className={`${BODY} font-normal`}>{cta.text}</p>
        <p className={`${SMALL} mt-1 text-white/70`}>{cta.note}</p>
      </div>

      <Link
        href={cta.action.href}
        className={`btn-pill ${BUTTON_WHITE} inline-flex justify-center shrink-0 self-start md:self-auto`}
      >
        {cta.action.label}
      </Link>
    </aside>
  );
}
