// src/app/studio/WhoWeAre.tsx
//
// Left-aligned to the standard gutters, in the same label / heading /
// paragraphs format as the service and Who We Help sections. Paragraphs run
// the full width to the right gutter, like the other sections.

import { HEADING, BODY, SMALL } from "@/components/shared/typography";
import Lines from "@/components/shared/Lines";

const WhoWeAre = () => {
  return (
    <section className="w-full bg-white section">
      <p className={`${SMALL} uppercase tracking-[0.25em] text-secondary`}>Who we are</p>

      <h2 className={`${HEADING} leading-tight mt-4 md:mt-6`}>
        <Lines lines={["Most studios render what you send.", "We understand what you're building."]} />
      </h2>

      <div className="mt-6 md:mt-8 flex flex-col gap-4 md:gap-6">
        <p className={`${BODY} text-black text-justify`}>
          ONYX RENDERS is an architecture, visualization and design coordination studio. Our team is made up of registered architects, 3D artists and BIM specialists, which means a drawing set is read the way a builder reads it, not traced the way an image-maker traces it.
        </p>
        <p className={`${BODY} text-secondary text-justify`}>
          That changes what you get back. Details resolve correctly. Clashes surface before site. Materials are specified, not guessed. And when a project moves from marketing images to permit drawings, you don't change partners halfway.
        </p>
        <p className={`${BODY} text-secondary text-justify`}>
          It is the slower way to build a studio, and it is the only reason the work holds up. We take a fixed number of projects at a time for the same reason.
        </p>
      </div>
    </section>
  );
};

export default WhoWeAre;
