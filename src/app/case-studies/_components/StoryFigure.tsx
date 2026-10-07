// src/app/case-studies/_components/StoryFigure.tsx
//
// One to three images side by side with a caption: bold title, then grey
// text. Used for the hero (full bleed) and for image blocks in the story
// (page width or text-column width). Several images stack on phones.

import Image from "next/image";
import { blurDataURL } from "@/constants";
import { SMALL } from "@/components/shared/typography";
import type { CaseStudyCaption, CaseStudyImage } from "@/lib/sanity";

export default function StoryFigure({
  images,
  captionTitle,
  captionText,
  frame,
  sizes,
  captionClassName = "",
  priority = false,
}: {
  images: CaseStudyImage[];
  /** Size of each image frame, e.g. "aspect-[4/3]". */
  frame: string;
  sizes: string;
  /** Gutter for the caption when the images are full bleed. */
  captionClassName?: string;
  priority?: boolean;
} & CaseStudyCaption) {
  const columns =
    images.length === 3 ? "sm:grid-cols-3" : images.length === 2 ? "sm:grid-cols-2" : "";

  return (
    <figure>
      <div className={`grid grid-cols-1 ${columns} gap-3 md:gap-4`}>
        {images.map((image, index) => (
          <div key={`${index}-${image.url}`} className={`relative ${frame} overflow-hidden bg-subtle`}>
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={sizes}
              priority={priority}
              placeholder="blur"
              blurDataURL={blurDataURL}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {(captionTitle || captionText) && (
        <figcaption className={`${SMALL} text-secondary mt-3 md:mt-4 max-w-xl ${captionClassName}`}>
          {captionTitle && <span className="font-semibold text-black">{captionTitle} </span>}
          {captionText}
        </figcaption>
      )}
    </figure>
  );
}
