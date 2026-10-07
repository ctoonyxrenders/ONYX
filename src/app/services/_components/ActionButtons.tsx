// src/app/services/_components/ActionButtons.tsx
//
// A row of pill buttons on a white section: the first solid brand teal, any
// further ones outlined, matching the site's primary/secondary buttons.

import Link from "next/link";
import { BUTTON_OUTLINE } from "@/components/shared/buttonStyles";
import type { CtaLink } from "../_types";

export default function ActionButtons({
  actions,
  className = "",
}: {
  actions: CtaLink[];
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-4 ${className}`}>
      {actions.map((action, index) => (
        <Link
          key={action.label}
          href={action.href}
          className={`btn-pill inline-flex justify-center ${
            index === 0 ? "btn-theme hover:bg-[#0e3035]" : BUTTON_OUTLINE
          }`}
        >
          {action.label}
        </Link>
      ))}
    </div>
  );
}
