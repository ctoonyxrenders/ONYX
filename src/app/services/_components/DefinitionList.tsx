// src/app/services/_components/DefinitionList.tsx
//
// Ruled two-column rows: bold term on the left, description on the right.
// Stacks on phones. Used by What You Receive and The Terms.

import { BODY } from "@/components/shared/typography";
import type { TextItem } from "../_types";

export default function DefinitionList({ items }: { items: TextItem[] }) {
  return (
    <dl className="border-b border-light">
      {items.map((item) => (
        <div
          key={item.title}
          className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-1 md:gap-8 border-t border-light py-4 md:py-5"
        >
          <dt className={`${BODY} font-bold`}>{item.title}</dt>
          <dd className={`${BODY} text-secondary text-justify`}>{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}
