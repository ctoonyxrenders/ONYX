// src/app/services/_components/NumberedSteps.tsx
//
// Ruled, numbered rows: "01" in a narrow column, then title and description.
// Numbers come from position, so content only supplies titles and text.
// Used by How It Is Made.

import { BODY, SMALL } from "@/components/shared/typography";
import type { TextItem } from "../_types";

export default function NumberedSteps({ items }: { items: TextItem[] }) {
  return (
    <ol className="border-b border-light">
      {items.map((item, index) => (
        <li
          key={item.title}
          className="grid grid-cols-[2.5rem_1fr] md:grid-cols-[3.5rem_1fr] border-t border-light py-4 md:py-5"
        >
          <span className={`${SMALL} tracking-[0.2em] text-secondary pt-0.5`}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className={`${BODY} font-bold`}>{item.title}</h3>
            <p className={`${BODY} mt-1 text-secondary text-justify`}>{item.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
