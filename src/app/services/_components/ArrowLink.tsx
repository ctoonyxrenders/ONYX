// src/app/services/_components/ArrowLink.tsx
//
// Underlined text link with a trailing arrow that nudges right on hover:
// "Read the full case study →", "Open the exterior gallery →".

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BODY } from "@/components/shared/typography";

export default function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${BODY} group inline-flex items-center gap-2 font-semibold text-black underline underline-offset-4 hover:text-brand transition-colors ${className}`}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform"
      />
    </Link>
  );
}
