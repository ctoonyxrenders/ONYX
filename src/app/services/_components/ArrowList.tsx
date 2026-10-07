// src/app/services/_components/ArrowList.tsx
//
// Ruled list with an arrow before each point: the reassurances in
// "If you are not ready".

import { ArrowRight } from "lucide-react";
import { BODY } from "@/components/shared/typography";

export default function ArrowList({ items }: { items: string[] }) {
  return (
    <ul className="border-b border-light">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3 md:gap-4 border-t border-light py-3 md:py-4"
        >
          <ArrowRight aria-hidden="true" className="w-4 h-4 mt-1 shrink-0 text-brand" />
          <span className={`${BODY} text-black`}>{item}</span>
        </li>
      ))}
    </ul>
  );
}
