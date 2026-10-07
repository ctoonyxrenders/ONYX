// src/app/services/_components/Prose.tsx
//
// Running text for a section: an optional darker lead paragraph, then body
// paragraphs, any of which can be a pull quote. Used by The Brief, How It Is
// Made and Proof. Capped at a comfortable line length; everything else in a
// section uses the full width.

import { BODY } from "@/components/shared/typography";
import type { ProseBlock } from "../_types";

export default function Prose({
  lead,
  blocks = [],
}: {
  lead?: string;
  blocks?: ProseBlock[];
}) {
  return (
    <div className="flex flex-col gap-4 md:gap-6 max-w-4xl">
      {lead && <p className={`${BODY} text-black text-justify`}>{lead}</p>}

      {blocks.map((block) =>
        typeof block === "string" ? (
          <p key={block} className={`${BODY} text-secondary text-justify`}>
            {block}
          </p>
        ) : (
          <blockquote
            key={block.quote}
            className={`${BODY} text-black border-l-2 border-brand pl-4 md:pl-6 my-2`}
          >
            {block.quote}
          </blockquote>
        )
      )}
    </div>
  );
}
